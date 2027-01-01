/**
 * EC2 Running Scheduler – Durable Functions implementation.
 *
 * Implements the running-control flow using AWS Lambda Durable Execution.
 * Step checkpoints, wait (no charge), and parallel map provide a flow equivalent to Step Functions.
 *
 * @see https://docs.aws.amazon.com/lambda/latest/dg/durable-execution-sdk.html
 */

import { withDurableExecution, type DurableContext } from '@aws/durable-execution-sdk-js';
import {
  EC2Client,
  DescribeInstancesCommand,
  StartInstancesCommand,
  StopInstancesCommand,
} from '@aws-sdk/client-ec2';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { ResourceGroupsTaggingAPIClient } from '@aws-sdk/client-resource-groups-tagging-api';
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import { WebClient } from '@slack/web-api';
import { NodeHttpHandler } from '@smithy/node-http-handler';
import { secretFetcher, type GetSecretValueJsonOptions } from 'aws-lambda-secret-fetcher';
import {
  buildNotificationEventDetail,
  formatNotificationText,
  INSTANCE_OUTCOME,
  instanceNotificationSentence,
  instanceStatusDisplay,
  notificationSubject,
  type FailedNotificationInstance,
  type NotificationInstance,
} from './core/notification-message';
import {
  failedInstanceIds,
  formatMapFailure,
  hasMapItemFailure,
  instanceIdFromTargetArn,
  MAP_COMPLETION_CONTINUE,
  mapCompletionConfig,
  mergeMapInstanceResults,
  notStartedMapCount,
  targetInstanceLocation,
} from './core/running-scheduler-map-failure';
import {
  formatResourceWaitFailure,
  getWaitAbortReason,
  isDesiredStableState,
  isTransitioningState,
  type ResourceWaitLimits,
} from './core/running-scheduler-predicates';
import { collectTaggedInstanceArns } from './core/running-scheduler-tag-pages';
import {
  parseMaxConcurrencyFromEnv,
  parseNotificationFromEnv,
  parseResourceWaitLimitsFromEnv,
  type ResolvedNotification,
} from './running-scheduler-wait-env';
import {
  INSTANCE_ACTION_FAILED_LOG,
  NOTIFICATION_CHANNEL_EVENT_BRIDGE,
  NOTIFICATION_CHANNEL_LOGS,
  NOTIFICATION_CHANNEL_SLACK,
  NOTIFICATION_CHANNEL_SNS,
  NOTIFICATION_EVENT_DETAIL_TYPE,
  NOTIFICATION_EVENT_SOURCE,
  NOTIFICATION_POST_FAILED_LOG,
  RESOURCE_WAIT_FAILED_LOG,
  RUNNING_SCHEDULER_EXECUTION_FAILED_LOG,
} from '../settings/consts';

/** One Slack Web API request. The client default has no timeout. */
const SLACK_REQUEST_TIMEOUT_MS = 30_000;
/** Slack Web API retries after the first attempt. The client default retries for about 30 minutes. */
const SLACK_RETRIES = 2;
/** TCP connect timeout for AWS SDK clients. */
const AWS_SDK_CONNECTION_TIMEOUT_MS = 5_000;
/** Per-attempt HTTP timeout for AWS SDK clients. */
const AWS_SDK_REQUEST_TIMEOUT_MS = 30_000;

/**
 * SDK client options. Region comes from the Lambda environment.
 *
 * @returns HTTP timeouts for one client instance.
 */
export const awsSdkClientConfig = (): {
  requestHandler: NodeHttpHandler;
} => ({
  requestHandler: new NodeHttpHandler({
    connectionTimeout: AWS_SDK_CONNECTION_TIMEOUT_MS,
    requestTimeout: AWS_SDK_REQUEST_TIMEOUT_MS,
  }),
});

/**
 * Options passed to {@link secretFetcher.getSecretValue} when loading the Slack secret.
 *
 * Retries cover transient extension HTTP errors (5xx, 429) and the extension
 * "not ready to serve traffic" response during cold starts.
 */
const SLACK_SECRET_FETCH_OPTIONS: GetSecretValueJsonOptions = Object.freeze({
  timeoutMs: 3000,
  retries: 5,
  baseBackoffMs: 300,
  format: 'json',
});

/**
 * Event payload from EventBridge Scheduler invoking this Lambda.
 *
 * @see {@link handler}
 */
export interface SchedulerEvent {
  /** Scheduler invocation parameters (tag filter and start/stop mode). */
  Params: {
    /** Tag key used to select EC2 instances. */
    TagKey: string;
    /** Tag values to match. */
    TagValues: string[];
    /** Whether to start or stop instances. */
    Mode: 'Start' | 'Stop';
  };
}

/** Thrown when the Slack secret JSON is missing a non-empty token or channel. */
const SLACK_SECRET_INVALID_MESSAGE = 'Slack secret must contain token and channel.';

/** One processed instance, including the ARN kept on the handler result. */
type ProcessedInstance = NotificationInstance & {
  /** EC2 instance ARN. */
  readonly resource: string;
};

/** Slack credentials and default channel loaded from Secrets Manager (`SLACK_SECRET_NAME`). */
interface SlackSecret {
  /** Slack bot token for the Slack `WebClient`. */
  token: string;
  /** Channel ID or name passed to `chat.postMessage`. */
  channel: string;
}

/**
 * Whether a secret payload is a JSON object with non-empty Slack `token` and `channel`.
 *
 * `getSecretValue` is called with `format: 'json'`, so a JSON `SecretString` arrives as a
 * parsed value. Text that is not JSON throws before this guard. A binary secret is rejected
 * by the fetcher unless `format` is `binary`.
 *
 * @param value - Value returned by {@link secretFetcher.getSecretValue}.
 * @returns `true` when `value` is a {@link SlackSecret}.
 */
const isSlackSecret = (value: unknown): value is SlackSecret => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  if (!('token' in value) || !('channel' in value)) {
    return false;
  }
  if (typeof value.token !== 'string' || value.token === '') {
    return false;
  }
  if (typeof value.channel !== 'string' || value.channel === '') {
    return false;
  }
  return true;
};

/**
 * Reads the Slack secret for one post.
 *
 * The caller must invoke this inside the post step. The return value stays in that step and is not checkpointed.
 *
 * @param secretName - Secrets Manager name from the Lambda environment.
 * @returns Token and channel for `chat.postMessage`.
 * @throws {Error} When the secret JSON is missing non-empty `token` or `channel`.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherResponseError} When the payload is `SecretBinary`,
 *   the secret text is not JSON, or the response format is invalid.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherSessionTokenError} When the Lambda session token is missing or invalid.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherPortError} When the extension HTTP port is invalid.
 * @throws {import('strict-env-resolver').StrictEnvValidationError} When a fetcher environment variable is invalid.
 * @throws {import('fetch-retrier').FetchRetrierHttpError} When the extension returns a non-retriable HTTP error.
 * @throws {import('fetch-retrier').FetchRetrierNetworkError} When extension requests fail at the network level.
 * @throws {import('fetch-retrier').FetchRetrierAbortError} When extension requests time out after all retries.
 * @throws {import('fetch-retrier').FetchRetrierInvalidOptionsError} When secret-fetch retry options are invalid.
 */
const readSlackSecret = async (secretName: string): Promise<SlackSecret> => {
  const value: unknown = await secretFetcher.getSecretValue(secretName, SLACK_SECRET_FETCH_OPTIONS);
  if (!isSlackSecret(value)) {
    throw new Error(SLACK_SECRET_INVALID_MESSAGE);
  }
  return value;
};

/**
 * Slack client with an explicit timeout and retry cap.
 *
 * @param token - Bot token from {@link readSlackSecret}. Not written to a step result.
 * @returns Client used for one post.
 */
const slackWebClient = (token: string): WebClient => new WebClient(token, {
  timeout: SLACK_REQUEST_TIMEOUT_MS,
  retryConfig: { retries: SLACK_RETRIES },
});

/**
 * Message of a value thrown inside a durable step.
 *
 * The durable runtime wraps a non-Error throw in an Error before the catch runs.
 *
 * @param error - Value caught from a notification send.
 * @returns A message safe to log. Does not include secrets.
 */
const errorText = (error: unknown): string => (error as Error).message;

/**
 * Processes one EC2 instance: describes state, issues start/stop when needed, then waits until
 * {@link isDesiredStableState} is satisfied (durable `step` / `wait` between attempts).
 *
 * Each loop iteration checks {@link getWaitAbortReason} before describe. Failures use
 * {@link formatResourceWaitFailure} (`ResourceWaitFailed:*` message prefix).
 *
 * @param ctx - Durable execution context (child context per instance recommended).
 * @param targetResource - EC2 instance ARN.
 * @param params - Scheduler params (`TagKey`, `TagValues`, `Mode`).
 * @param resourceIndex - Index used in durable step names for this resource.
 * @param waitLimits - Per-instance caps from {@link parseResourceWaitLimitsFromEnv} (set by the CDK construct).
 * @returns Final resource ARN, EC2 state name, parsed account, region, instance id, and succeeded or skipped outcome.
 * @throws {Error} When wait limits are exceeded (`MaxLoopCountExceeded`, `MaxElapsedTimeExceeded`),
 *   the instance is in an unexpected state (`UnexpectedInstanceState`), a Describe/Start/Stop call fails,
 *   or the loop exits without a stable goal state.
 */
const processOneResource = async (
  ctx: DurableContext,
  targetResource: string,
  params: SchedulerEvent['Params'],
  resourceIndex: number,
  waitLimits: ResourceWaitLimits,
): Promise<ProcessedInstance> => {
  const location = targetInstanceLocation(targetResource);
  const identifier = location.identifier;
  const account = location.account;
  const region = location.region;
  const stepPrefix = `resource-${resourceIndex}-${identifier}`;

  ctx.logger.info('processOneResource: start', {
    resourceIndex,
    identifier,
    region,
    account,
    mode: params.Mode,
    maxLoopCount: waitLimits.maxLoopCount,
    maxElapsedSeconds: waitLimits.maxElapsedSeconds,
    statusChangeWaitSeconds: waitLimits.statusChangeWaitSeconds,
  });

  let loopCount = 0;
  let currentState = '';
  do {
    const abortReason = await ctx.step(`${stepPrefix}-wait-limit-check-${loopCount}`, async () =>
      getWaitAbortReason(loopCount, waitLimits),
    );
    if (abortReason) {
      const message = formatResourceWaitFailure(abortReason, {
        identifier,
        mode: params.Mode,
        currentState: currentState || 'unknown',
        loopCount,
        limits: waitLimits,
      });
      ctx.logger.error('processOneResource: wait limit exceeded', {
        identifier,
        abortReason,
        loopCount,
        currentState,
        maxLoopCount: waitLimits.maxLoopCount,
        maxElapsedSeconds: waitLimits.maxElapsedSeconds,
      });
      ctx.logger.error(message);
      throw new Error(message);
    }

    currentState = await ctx.step(`${stepPrefix}-describe-${loopCount}`, async () => {
      const ec2 = new EC2Client(awsSdkClientConfig());
      const out = await ec2.send(new DescribeInstancesCommand({ InstanceIds: [identifier] }));
      return out.Reservations?.[0]?.Instances?.[0]?.State?.Name ?? 'unknown';
    });

    ctx.logger.info('processOneResource: described', {
      identifier,
      loopCount,
      currentState,
      mode: params.Mode,
    });

    const mode = params.Mode;

    if (mode === 'Start' && currentState === 'stopped') {
      ctx.logger.info('processOneResource: starting instance', { identifier, loopCount });
      await ctx.step(`${stepPrefix}-start-${loopCount}`, async () => {
        const ec2 = new EC2Client(awsSdkClientConfig());
        await ec2.send(new StartInstancesCommand({ InstanceIds: [identifier] }));
      });
      ctx.logger.info('processOneResource: wait after start', {
        identifier,
        seconds: waitLimits.statusChangeWaitSeconds,
      });
      await ctx.wait(`${stepPrefix}-wait-after-start-${loopCount}`, { seconds: waitLimits.statusChangeWaitSeconds });
      loopCount += 1;
      continue;
    }

    if (mode === 'Stop' && currentState === 'running') {
      ctx.logger.info('processOneResource: stopping instance', { identifier, loopCount });
      await ctx.step(`${stepPrefix}-stop-${loopCount}`, async () => {
        const ec2 = new EC2Client(awsSdkClientConfig());
        await ec2.send(new StopInstancesCommand({ InstanceIds: [identifier] }));
      });
      ctx.logger.info('processOneResource: wait after stop', {
        identifier,
        seconds: waitLimits.statusChangeWaitSeconds,
      });
      await ctx.wait(`${stepPrefix}-wait-after-stop-${loopCount}`, { seconds: waitLimits.statusChangeWaitSeconds });
      loopCount += 1;
      continue;
    }

    if (isTransitioningState(mode, currentState)) {
      ctx.logger.info('processOneResource: wait while transitioning', {
        identifier,
        loopCount,
        currentState,
        mode,
        seconds: waitLimits.statusChangeWaitSeconds,
      });
      await ctx.wait(`${stepPrefix}-wait-while-transitioning-${loopCount}`, { seconds: waitLimits.statusChangeWaitSeconds });
      loopCount += 1;
      continue;
    }

    if (!isDesiredStableState(mode, currentState)) {
      const message = formatResourceWaitFailure('UnexpectedInstanceState', {
        identifier,
        mode,
        currentState,
        loopCount,
        limits: waitLimits,
      });
      ctx.logger.error('processOneResource: unexpected state', {
        identifier,
        mode,
        currentState,
        loopCount,
      });
      ctx.logger.error(message);
      throw new Error(message);
    }
  } while (!isDesiredStableState(params.Mode, currentState));

  ctx.logger.info('processOneResource: reached desired stable state', {
    identifier,
    finalState: currentState,
    mode: params.Mode,
    loopCount,
  });

  const outcome = loopCount === 0 ? INSTANCE_OUTCOME.SKIPPED : INSTANCE_OUTCOME.SUCCEEDED;
  return {
    identifier,
    account,
    region,
    resource: targetResource,
    status: currentState,
    outcome,
  };
};

/**
 * Builds the summary record for an instance whose map item failed.
 *
 * @param targetResource - EC2 instance ARN from the map input.
 * @param errorMessage - Child failure message.
 * @returns Failed instance fields for notification and the handler result.
 */
const failedProcessedInstance = (
  targetResource: string,
  errorMessage: string,
): ProcessedInstance & FailedNotificationInstance => {
  const location = targetInstanceLocation(targetResource);
  return {
    identifier: location.identifier,
    account: location.account,
    region: location.region,
    resource: targetResource,
    status: 'unknown',
    outcome: INSTANCE_OUTCOME.FAILED,
    errorMessage,
  };
};

/**
 * Logs a notification send failure for the CloudWatch metric filter.
 *
 * The instance start/stop result is left unchanged.
 *
 * @param ctx - Durable context whose logger receives the error line.
 * @param step - Durable step name.
 * @param channel - Notification channel that failed.
 * @param error - Failure from the send. Tokens are not logged.
 */
const logNotificationFailure = (
  ctx: DurableContext,
  step: string,
  channel: ResolvedNotification['channel'],
  error: unknown,
): void => {
  ctx.logger.error(NOTIFICATION_POST_FAILED_LOG, {
    step,
    notificationChannel: channel,
    errorMessage: errorText(error),
  });
};

/**
 * Posts the Slack parent message.
 *
 * The secret is read inside the step. The checkpoint stores the thread timestamp, or an empty string when the post fails.
 * A secret that is not JSON with non-empty `token` and `channel` fails the step and the run.
 * A `chat.postMessage` failure is logged and returns no thread timestamp.
 *
 * @param ctx - Root durable execution context.
 * @param slackSecretName - Secrets Manager name. Not a step result.
 * @param mode - Start or stop.
 * @returns Slack thread timestamp, or `undefined` when the post failed.
 * @throws {Error} When the secret JSON is missing `token` or `channel`.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherResponseError} When the secret text is not JSON.
 */
const postSlackParent = async (
  ctx: DurableContext,
  slackSecretName: string,
  mode: 'Start' | 'Stop',
): Promise<string | undefined> => {
  ctx.logger.info('running-scheduler: posting parent Slack message', { mode });
  const threadTs = await ctx.step('post-slack-messages', async () => {
    ctx.logger.info('running-scheduler: fetching Slack secret', { secretName: slackSecretName });
    const secret = await readSlackSecret(slackSecretName);
    const client = slackWebClient(secret.token);
    try {
      const posted = await client.chat.postMessage({
        channel: secret.channel,
        text: notificationSubject(mode),
      });
      return posted.ts ?? '';
    } catch (error: unknown) {
      logNotificationFailure(ctx, 'post-slack-messages', NOTIFICATION_CHANNEL_SLACK, error);
      return '';
    }
  });
  if (threadTs === '') {
    return undefined;
  }
  ctx.logger.info('running-scheduler: parent Slack message posted', { threadTs });
  return threadTs;
};

/**
 * Posts one Slack thread reply for a finished instance.
 *
 * Reads the secret again inside this step so the parent step does not pass the token or channel.
 *
 * @param ctx - Child durable context for this instance.
 * @param slackSecretName - Secrets Manager name. Not a step result.
 * @param threadTs - Parent thread timestamp. Omitted when the parent post failed.
 * @param instance - Finished instance.
 * @throws {Error} When the secret JSON is missing `token` or `channel`.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherResponseError} When the secret text is not JSON.
 */
const postSlackThread = async (
  ctx: DurableContext,
  slackSecretName: string,
  threadTs: string | undefined,
  instance: ProcessedInstance,
): Promise<void> => {
  const display = instanceStatusDisplay(instance.status);
  const failed = instance.outcome === INSTANCE_OUTCOME.FAILED;
  ctx.logger.info('running-scheduler: posting thread Slack message', {
    identifier: instance.identifier,
    status: instance.status,
    outcome: instance.outcome,
  });
  await ctx.step('post-slack-child-messages', async () => {
    const secret = await readSlackSecret(slackSecretName);
    const client = slackWebClient(secret.token);
    try {
      await client.chat.postMessage({
        channel: secret.channel,
        ...(threadTs ? { thread_ts: threadTs } : {}),
        attachments: [
          {
            color: failed ? '#d00000' : '#36a64f',
            pretext: instanceNotificationSentence(instance),
            fields: [
              { title: 'Account', value: instance.account, short: true },
              { title: 'Region', value: instance.region, short: true },
              { title: 'Identifier', value: instance.identifier, short: true },
              { title: 'Status', value: display.name, short: true },
            ],
          },
        ],
      });
    } catch (error: unknown) {
      logNotificationFailure(ctx, 'post-slack-child-messages', NOTIFICATION_CHANNEL_SLACK, error);
    }
  });
};

/**
 * Sends the plain-text summary for logs, SNS, or EventBridge.
 *
 * SNS is one publish after every instance finishes, because email subscriptions have no thread.
 * A send failure is logged inside the durable step and does not fail the run. SDK retries stay on the client.
 *
 * @param ctx - Root durable execution context.
 * @param notification - Channel resolved from the environment.
 * @param mode - Start or stop.
 * @param instances - Instances that finished processing.
 */
const publishSummary = async (
  ctx: DurableContext,
  notification: ResolvedNotification,
  mode: 'Start' | 'Stop',
  instances: readonly NotificationInstance[],
): Promise<void> => {
  if (notification.channel === NOTIFICATION_CHANNEL_SLACK) {
    return;
  }

  const text = formatNotificationText(mode, instances);
  if (notification.channel === NOTIFICATION_CHANNEL_LOGS) {
    await ctx.step('log-notification', async () => {
      ctx.logger.info('running-scheduler: notification', {
        notificationChannel: notification.channel,
        subject: text.subject,
        message: text.message,
      });
    });
    return;
  }
  if (notification.channel === NOTIFICATION_CHANNEL_SNS) {
    const topicArn = notification.topicArn;
    await ctx.step('publish-sns-notification', async () => {
      try {
        const sns = new SNSClient(awsSdkClientConfig());
        // Email subscriptions show Subject as the mail subject and Message as the plain-text body.
        await sns.send(new PublishCommand({
          TopicArn: topicArn,
          Subject: text.subject,
          Message: text.message,
        }));
      } catch (error: unknown) {
        logNotificationFailure(ctx, 'publish-sns-notification', NOTIFICATION_CHANNEL_SNS, error);
      }
    });
    return;
  }

  const eventBusName = notification.eventBusName;
  const detail = buildNotificationEventDetail(mode, instances);
  await ctx.step('put-notification-event', async () => {
    try {
      const events = new EventBridgeClient(awsSdkClientConfig());
      const sent = await events.send(new PutEventsCommand({
        Entries: [{
          EventBusName: eventBusName,
          Source: NOTIFICATION_EVENT_SOURCE,
          DetailType: NOTIFICATION_EVENT_DETAIL_TYPE,
          Detail: JSON.stringify(detail),
        }],
      }));
      const failedCount = sent.FailedEntryCount ?? 0;
      if (failedCount === 0) {
        return;
      }
      logNotificationFailure(
        ctx,
        'put-notification-event',
        NOTIFICATION_CHANNEL_EVENT_BRIDGE,
        new Error(sent.Entries?.[0]?.ErrorMessage ?? 'PutEvents entry failed'),
      );
    } catch (error: unknown) {
      logNotificationFailure(ctx, 'put-notification-event', NOTIFICATION_CHANNEL_EVENT_BRIDGE, error);
    }
  });
};

/**
 * One scheduler invocation.
 *
 * Failures are not caught here. {@link handler} logs them and rethrows.
 *
 * @param event - Scheduler payload.
 * @param ctx - Root durable execution context.
 * @returns The same result as {@link handler}.
 */
const runRunningScheduler = async (event: SchedulerEvent, ctx: DurableContext) => {
  const params = event.Params;

  ctx.logger.info('running-scheduler: invocation', {
    mode: params?.Mode,
    tagKey: params?.TagKey,
    tagValueCount: params?.TagValues?.length ?? 0,
  });

  if (!params?.TagKey || !params?.TagValues || !params?.Mode) {
    throw new Error('Invalid event: Params.TagKey, Params.TagValues, Params.Mode are required.');
  }

  const waitLimits = parseResourceWaitLimitsFromEnv();
  const maxConcurrency = parseMaxConcurrencyFromEnv();
  const notification = parseNotificationFromEnv();
  const slackSecretName = notification.channel === NOTIFICATION_CHANNEL_SLACK
    ? notification.slackSecretName
    : undefined;

  const targetResources = await ctx.step('get-target-resources', async () => {
    const client = new ResourceGroupsTaggingAPIClient(awsSdkClientConfig());
    const collected = await collectTaggedInstanceArns(client, params.TagKey, params.TagValues);
    ctx.logger.info('running-scheduler: get-target-resources done', {
      count: collected.arns.length,
      pageCount: collected.pageCount,
    });
    return [...collected.arns];
  });

  if (targetResources.length === 0) {
    ctx.logger.info('running-scheduler: no matching instances', { tagKey: params.TagKey });
    return { status: 'TargetResourcesNotFound' as const };
  }

  const threadTs = slackSecretName !== undefined
    ? await postSlackParent(ctx, slackSecretName, params.Mode)
    : undefined;

  ctx.logger.info('running-scheduler: starting parallel instance processing', {
    count: targetResources.length,
    maxConcurrency,
  });

  const results = await ctx.map(
    'process-target-resources',
    targetResources,
    async (mapCtx: DurableContext, targetResource: string, index: number): Promise<ProcessedInstance> => {
      return mapCtx.runInChildContext(`resource-${index}`, async (childCtx: DurableContext) => {
        try {
          const result = await processOneResource(childCtx, targetResource, params, index, waitLimits);
          if (slackSecretName === undefined) {
            return result;
          }
          await postSlackThread(childCtx, slackSecretName, threadTs, result);
          return result;
        } catch (error: unknown) {
          // Durable wraps a thrown non-Error as Error before it leaves the child context.
          const errorMessage = (error as Error).message;
          if (errorMessage === SLACK_SECRET_INVALID_MESSAGE) {
            throw error;
          }
          if (!errorMessage.includes(RESOURCE_WAIT_FAILED_LOG)) {
            childCtx.logger.error(INSTANCE_ACTION_FAILED_LOG, {
              identifier: instanceIdFromTargetArn(targetResource),
              errorMessage,
            });
          }
          if (slackSecretName !== undefined) {
            await postSlackThread(
              childCtx,
              slackSecretName,
              threadTs,
              failedProcessedInstance(targetResource, errorMessage),
            );
          }
          throw error;
        }
      });
    },
    {
      maxConcurrency,
      completionConfig: mapCompletionConfig(MAP_COMPLETION_CONTINUE),
    },
  );

  const failedItems = results.failed().slice().sort((left, right) => left.index - right.index);
  const secretFailure = failedItems.find((item) => item.error.message === SLACK_SECRET_INVALID_MESSAGE);
  if (secretFailure !== undefined) {
    throw new Error(SLACK_SECRET_INVALID_MESSAGE);
  }

  let mapFailureSummary: string | undefined;
  if (hasMapItemFailure(results.failureCount)) {
    const failedNames = failedInstanceIds(targetResources, failedItems.map((item) => item.index));
    const notStarted = notStartedMapCount(targetResources.length, results.totalCount);
    const firstErrorMessage = failedItems[0]?.error.message ?? '';
    mapFailureSummary = formatMapFailure(failedNames, notStarted, firstErrorMessage);
    ctx.logger.error('running-scheduler: map failed', {
      failedNames,
      notStarted,
      summary: mapFailureSummary,
    });
  }

  const succeededResults = results.succeeded().map((item) => ({
    index: item.index,
    result: item.result,
  }));
  const failedResults = failedItems.map((item) => {
    const targetResource = targetResources[item.index] ?? '';
    return {
      index: item.index,
      result: failedProcessedInstance(targetResource, item.error.message),
    };
  });
  const resultList = mergeMapInstanceResults(targetResources.length, [...succeededResults, ...failedResults]);
  await publishSummary(ctx, notification, params.Mode, resultList);

  if (mapFailureSummary !== undefined) {
    throw new Error(mapFailureSummary);
  }

  ctx.logger.info('running-scheduler: completed', {
    processed: targetResources.length,
    resultCount: resultList.length,
    notificationChannel: notification.channel,
  });
  return {
    status: 'Completed' as const,
    processed: targetResources.length,
    results: resultList,
  };
};

/**
 * Writes {@link RUNNING_SCHEDULER_EXECUTION_FAILED_LOG} for a failed invocation.
 *
 * The log carries no instance id, because this wrapper does not know which instance failed.
 * It also omits secrets. {@link handler} rethrows the original error.
 *
 * @param error - Failure from {@link runRunningScheduler}.
 */
const logExecutionFailure = (error: unknown): void => {
  console.error(RUNNING_SCHEDULER_EXECUTION_FAILED_LOG, {
    identifier: undefined,
    errorMessage: error instanceof Error ? error.message : undefined,
  });
};

/**
 * Durable Lambda entry point for the EC2 running scheduler.
 *
 * Resolves instances via every page of `tag:GetResources`, runs {@link processOneResource} for each ARN
 * in parallel (bounded concurrency), then reports the run on the configured notification channel.
 * Logs are the default. Slack posts a parent message and per-instance thread replies. SNS publishes
 * one plain-text message after processing. EventBridge publishes one event to the configured bus.
 * Durable `step` / `wait` / `map` let the run resume across suspensions.
 *
 * Reads per-instance wait limits from `PROCESS_RESOURCE_MAX_LOOP_COUNT`,
 * `PROCESS_RESOURCE_MAX_ELAPSED_SECONDS`, and `PROCESS_RESOURCE_STATUS_CHANGE_WAIT_SECONDS`
 * via {@link parseResourceWaitLimitsFromEnv}, and map concurrency from
 * `PROCESS_RESOURCES_MAX_CONCURRENCY` via {@link parseMaxConcurrencyFromEnv}.
 * Slack reads its secret via {@link secretFetcher} inside each post step (Parameters and Secrets Lambda Extension).
 * The token and channel are not step results, so durable execution history does not store them.
 * Notification send failures are logged as {@link NOTIFICATION_POST_FAILED_LOG} and do not fail the run.
 * An instance wait failure is logged with the `ResourceWaitFailed` message. A Describe/Start/Stop failure is logged as {@link INSTANCE_ACTION_FAILED_LOG}.
 * Those instance failures stay in the summary. After the summary is sent, the run fails with the map failure text.
 * Any failure is written with {@link RUNNING_SCHEDULER_EXECUTION_FAILED_LOG} and rethrown.
 *
 * @param event - Payload from EventBridge Scheduler; must include `Params.TagKey`, `Params.TagValues`, `Params.Mode`.
 * @param ctx - Root durable execution context.
 * @returns
 * - `{ status: 'TargetResourcesNotFound' }` when every tag page has zero instance ARNs. Nothing is sent.
 * - `{ status: 'Completed', processed, results }` when instances were handled. `results` includes succeeded, skipped, and failed instances.
 * @throws {Error} If `Params` is invalid, or the Slack secret JSON is missing non-empty `token` or `channel`.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherResponseError} When the Slack secret payload is `SecretBinary`,
 *   the secret text is not JSON, or the response format is invalid.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherSessionTokenError} When the Lambda session token is missing or invalid.
 * @throws {import('aws-lambda-secret-fetcher').SecretFetcherPortError} When the extension HTTP port is invalid.
 * @throws {import('strict-env-resolver').StrictEnvValidationError} When required env vars are missing or not positive integers,
 *   or a fetcher environment variable is invalid.
 * @throws {import('fetch-retrier').FetchRetrierHttpError} When the extension returns a non-retriable HTTP error.
 * @throws {import('fetch-retrier').FetchRetrierNetworkError} When extension requests fail at the network level.
 * @throws {import('fetch-retrier').FetchRetrierAbortError} When extension requests time out after all retries.
 * @throws {import('fetch-retrier').FetchRetrierInvalidOptionsError} When secret-fetch retry options are invalid.
 */
export const handler = withDurableExecution(async (event: SchedulerEvent, ctx: DurableContext) => {
  try {
    return await runRunningScheduler(event, ctx);
  } catch (error: unknown) {
    logExecutionFailure(error);
    throw error;
  }
});
