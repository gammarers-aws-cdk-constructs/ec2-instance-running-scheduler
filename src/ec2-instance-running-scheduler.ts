import { ArnFormat, Duration, RemovalPolicy, Stack, TimeZone } from 'aws-cdk-lib';
import { type IEventBus } from 'aws-cdk-lib/aws-events';
import { Effect, ManagedPolicy, PolicyStatement, Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import {
  ApplicationLogLevel,
  Architecture,
  type IFunction,
  LoggingFormat,
  ParamsAndSecretsLayerVersion,
  ParamsAndSecretsLogLevel,
  ParamsAndSecretsVersions,
  SystemLogLevel,
} from 'aws-cdk-lib/aws-lambda';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { Schedule as SchedulerSchedule, ScheduleExpression, ScheduleTargetInput } from 'aws-cdk-lib/aws-scheduler';
import { LambdaInvoke } from 'aws-cdk-lib/aws-scheduler-targets';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import { type ITopic } from 'aws-cdk-lib/aws-sns';
import { Queue, QueueEncryption } from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';
import { type LambdaSaturationDetector } from 'lambda-saturation-detector';
import { ResourceCriteriaValidator, type ConstructResourceTagCriteria } from 'resource-criteria-validator';
import { RunningSchedulerFunction } from './funcs/running-scheduler-function';
import {
  createRunningSchedulerFailureDetection,
  type RunningSchedulerFailureDetection,
  type RunningSchedulerFailureDetectionProps,
} from './running-scheduler-failure-detection';
import {
  createRunningSchedulerSaturationDetection,
  type RunningSchedulerSaturationDetectionProps,
} from './running-scheduler-saturation-detection';
import {
  DEFAULT_MAX_CONCURRENCY,
  DEFAULT_MAX_ELAPSED_SECONDS,
  DEFAULT_MAX_LOOP_COUNT,
  DEFAULT_STATUS_CHANGE_WAIT_SECONDS,
  NOTIFICATION_CHANNEL_ENV,
  NOTIFICATION_CHANNEL_EVENT_BRIDGE,
  NOTIFICATION_CHANNEL_LOGS,
  NOTIFICATION_CHANNEL_SLACK,
  NOTIFICATION_CHANNEL_SNS,
  NOTIFICATION_EVENT_BUS_NAME_ENV,
  NOTIFICATION_TOPIC_ARN_ENV,
  PROCESS_RESOURCE_MAX_ELAPSED_SECONDS_ENV,
  PROCESS_RESOURCE_MAX_LOOP_COUNT_ENV,
  PROCESS_RESOURCE_STATUS_CHANGE_WAIT_SECONDS_ENV,
  PROCESS_RESOURCES_MAX_CONCURRENCY_ENV,
  SLACK_SECRET_NAME_ENV,
} from './settings/consts';

/**
 * Cron-style schedule configuration for start/stop actions.
 */
export interface Schedule {
  /** Time zone for the schedule (e.g. ETC_UTC). */
  readonly timezone: TimeZone;
  /** Cron minute (0–59). */
  readonly minute?: string;
  /** Cron hour (0–23). */
  readonly hour?: string;
  /** Cron day of week (e.g. MON-FRI). */
  readonly week?: string;
}

/**
 * Slack notification. The construct grants secret read and attaches the Parameters and Secrets extension.
 *
 * The secret JSON must contain non-empty `token` and `channel` strings.
 */
export interface SlackNotification {
  /** Selects Slack. */
  readonly channel: typeof NOTIFICATION_CHANNEL_SLACK;
  /** Name of the Secrets Manager secret containing Slack `token` and `channel`. */
  readonly slackSecretName: string;
}

/**
 * Amazon SNS notification. The construct grants `sns:Publish` on {@link topic} and does not create the topic.
 *
 * Email subscriptions receive one plain-text message per run. HTML is not used.
 */
export interface SnsNotification {
  /** Selects Amazon SNS. */
  readonly channel: typeof NOTIFICATION_CHANNEL_SNS;
  /** Existing topic. Attach an email subscription on this topic to deliver mail. */
  readonly topic: ITopic;
}

/**
 * EventBridge custom-bus notification. The construct grants `events:PutEvents` and does not create the bus or rules.
 */
export interface EventBridgeNotification {
  /** Selects an EventBridge custom bus. */
  readonly channel: typeof NOTIFICATION_CHANNEL_EVENT_BRIDGE;
  /** Existing custom event bus. */
  readonly eventBus: IEventBus;
}

/**
 * Where a completed run is reported.
 *
 * Omit {@link EC2InstanceRunningSchedulerProps.notification} to log the same text and send nothing else.
 * Only one channel is accepted.
 */
export type RunningSchedulerNotification = SlackNotification | SnsNotification | EventBridgeNotification;

/**
 * CDK-side limits for per-instance stable-state waiting in the Durable Lambda handler.
 *
 * Optional fields map to {@link PROCESS_RESOURCE_MAX_LOOP_COUNT_ENV},
 * {@link PROCESS_RESOURCE_MAX_ELAPSED_SECONDS_ENV}, and
 * {@link PROCESS_RESOURCE_STATUS_CHANGE_WAIT_SECONDS_ENV} on the running scheduler function.
 * Prevents abnormal or stuck transitions from running until the Durable execution timeout.
 *
 * The handler reads the same numbers from its environment and applies them as required limits.
 */
export interface ResourceWaitLimits {
  /**
   * Maximum describe/wait loop iterations per instance.
   *
   * @default {@link DEFAULT_MAX_LOOP_COUNT} (90)
   */
  readonly maxLoopCount?: number;
  /**
   * Wait budget in seconds for one instance to stabilize.
   *
   * Converted to an attempt count with {@link ResourceWaitLimits.statusChangeWaitSeconds}.
   *
   * @default {@link DEFAULT_MAX_ELAPSED_SECONDS} (1800, 30 minutes)
   */
  readonly maxElapsedSeconds?: number;
  /**
   * Seconds to wait between describe iterations after start/stop or while transitioning.
   *
   * Lower values detect state changes sooner; higher values reduce DescribeInstances calls.
   *
   * @default {@link DEFAULT_STATUS_CHANGE_WAIT_SECONDS} (20)
   */
  readonly statusChangeWaitSeconds?: number;
}

/**
 * Lambda invoke settings and bounded parallelism for the running scheduler function.
 *
 * Increase {@link memorySize} and {@link maxConcurrency} when a single invocation targets
 * many instances.
 */
export interface RunningSchedulerRuntimeProps {
  /**
   * Memory allocated to the running scheduler Lambda, in MB.
   *
   * @default 512
   */
  readonly memorySize?: number;
  /**
   * Invoke timeout for the Lambda function (not the durable execution timeout).
   *
   * AWS Lambda's maximum invoke timeout is 15 minutes. Durable waits can continue
   * beyond this via {@link RunningSchedulerDurableProps.executionTimeout}.
   *
   * @default Duration.minutes(15)
   */
  readonly timeout?: Duration;
  /**
   * Maximum number of instances processed in parallel by the durable `map`.
   *
   * @default {@link DEFAULT_MAX_CONCURRENCY} (10)
   */
  readonly maxConcurrency?: number;
}

/**
 * Durable Execution timeout and history retention for the running scheduler Lambda.
 */
export interface RunningSchedulerDurableProps {
  /**
   * Maximum duration of a durable execution.
   *
   * Increase when many instances are processed with long per-instance waits.
   *
   * @default Duration.hours(2)
   */
  readonly executionTimeout?: Duration;
  /**
   * How long to retain durable execution history.
   *
   * @default Duration.days(1)
   */
  readonly retentionPeriod?: Duration;
}

/**
 * CloudWatch Logs settings for the running scheduler function log group.
 */
export interface RunningSchedulerLogGroupProps {
  /**
   * How long to retain application logs.
   *
   * @default RetentionDays.THREE_MONTHS
   */
  readonly retention?: RetentionDays;
  /**
   * Removal policy for the log group.
   *
   * A failed create deletes the log group. After a successful create, stack
   * deletion and replacement keep the logs.
   *
   * @default RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE
   */
  readonly removalPolicy?: RemovalPolicy;
}

/**
 * Properties for creating an EC2 instance running scheduler.
 */
export interface EC2InstanceRunningSchedulerProps {
  /** Tag-based targeting for EC2 instances to start/stop. */
  readonly targetResource: ConstructResourceTagCriteria;
  /** Whether EventBridge Scheduler rules are enabled. Defaults to true if omitted. */
  readonly enableScheduling?: boolean;
  /**
   * Where to report a completed run.
   *
   * @default logs only (no Slack, SNS, or EventBridge permissions)
   */
  readonly notification?: RunningSchedulerNotification;
  /** Cron schedule for stopping instances. */
  readonly stopSchedule?: Schedule;
  /** Cron schedule for starting instances. */
  readonly startSchedule?: Schedule;
  /**
   * Per-instance wait limits for the running scheduler Lambda.
   *
   * @default {@link DEFAULT_MAX_LOOP_COUNT}, {@link DEFAULT_MAX_ELAPSED_SECONDS}, {@link DEFAULT_STATUS_CHANGE_WAIT_SECONDS}
   */
  readonly resourceWait?: ResourceWaitLimits;
  /**
   * Lambda memory, invoke timeout, and per-invocation instance concurrency.
   *
   * @default 512 MB, 15 minutes, {@link DEFAULT_MAX_CONCURRENCY} (10)
   */
  readonly runtime?: RunningSchedulerRuntimeProps;
  /**
   * Durable Execution timeout and history retention.
   *
   * @default executionTimeout 2 hours, retentionPeriod 1 day
   */
  readonly durable?: RunningSchedulerDurableProps;
  /**
   * CloudWatch Logs retention and removal policy for the function log group.
   *
   * @default RetentionDays.THREE_MONTHS, RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE
   */
  readonly logGroup?: RunningSchedulerLogGroupProps;
  /**
   * Optional CloudWatch alarms and log-based metrics for failure detection.
   *
   * Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.
   *
   * @default disabled when omitted
   */
  readonly failureDetection?: RunningSchedulerFailureDetectionProps;
  /**
   * Optional CloudWatch alarms for Lambda Duration saturation.
   *
   * Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.
   *
   * @default disabled when omitted
   */
  readonly saturationDetection?: RunningSchedulerSaturationDetectionProps;
}

/** Default Lambda memory in MB. */
const DEFAULT_LAMBDA_MEMORY_SIZE = 512;
/** Default Lambda invoke timeout. */
const DEFAULT_LAMBDA_TIMEOUT = Duration.minutes(15);
/** Default durable execution timeout. */
const DEFAULT_DURABLE_EXECUTION_TIMEOUT = Duration.hours(2);
/** Default durable execution history retention. */
const DEFAULT_DURABLE_RETENTION_PERIOD = Duration.days(1);
/**
 * Extra Scheduler deliveries after the first attempt.
 *
 * Exhausted events are sent to the schedule dead-letter queue.
 */
const SCHEDULE_TARGET_RETRY_ATTEMPTS = 2;
/** Scheduler stops retrying once the original event is this old. */
const SCHEDULE_TARGET_MAX_EVENT_AGE = Duration.minutes(15);
/** How long exhausted schedule events stay in the dead-letter queue. */
const SCHEDULE_DEAD_LETTER_RETENTION = Duration.days(14);

/**
 * Returns `value` when set, otherwise `defaultValue`.
 *
 * @param name - Property path used in the error message.
 * @param value - Optional positive integer from construct props.
 * @param defaultValue - Fallback when `value` is omitted.
 * @returns A positive integer.
 * @throws {Error} When `value` is set and is not a positive integer.
 */
const resolvePositiveInteger = (name: string, value: number | undefined, defaultValue: number): number => {
  if (value === undefined) {
    return defaultValue;
  }
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
};

/**
 * Rejects a Slack channel whose secret name is blank.
 *
 * @param notification - Optional notification channel.
 * @throws {Error} When `notification.slackSecretName` is empty or whitespace.
 */
const assertNotification = (notification: RunningSchedulerNotification | undefined): void => {
  if (!notification || notification.channel !== NOTIFICATION_CHANNEL_SLACK) {
    return;
  }
  if (notification.slackSecretName.trim() !== '') {
    return;
  }
  throw new Error('notification.slackSecretName must be a non-empty string');
};

/**
 * Environment variables that select the notification channel at runtime.
 *
 * @param notification - Optional notification channel.
 * @returns Variables merged onto the running scheduler function.
 */
const notificationEnvironment = (
  notification: RunningSchedulerNotification | undefined,
): { [key: string]: string } => {
  if (!notification) {
    return { [NOTIFICATION_CHANNEL_ENV]: NOTIFICATION_CHANNEL_LOGS };
  }
  if (notification.channel === NOTIFICATION_CHANNEL_SLACK) {
    return {
      [NOTIFICATION_CHANNEL_ENV]: notification.channel,
      [SLACK_SECRET_NAME_ENV]: notification.slackSecretName,
    };
  }
  if (notification.channel === NOTIFICATION_CHANNEL_SNS) {
    return {
      [NOTIFICATION_CHANNEL_ENV]: notification.channel,
      [NOTIFICATION_TOPIC_ARN_ENV]: notification.topic.topicArn,
    };
  }
  return {
    [NOTIFICATION_CHANNEL_ENV]: notification.channel,
    [NOTIFICATION_EVENT_BUS_NAME_ENV]: notification.eventBus.eventBusName,
  };
};

/**
 * Schedule target for one start or stop cron.
 *
 * Retry is set here because the schedule invokes alias `live`. `retryAttempts` on the function
 * would only configure asynchronous `EventInvokeConfig` for `$LATEST`.
 *
 * @param alias - Published alias the schedule invokes.
 * @param deadLetterQueue - Queue that receives events after the retry limit.
 * @param targetResource - Tag key and values copied into the schedule input.
 * @param mode - `Start` or `Stop`.
 * @returns Lambda target with a short retry policy and the shared dead-letter queue.
 */
const scheduleLambdaTarget = (
  alias: IFunction,
  deadLetterQueue: Queue,
  targetResource: ConstructResourceTagCriteria,
  mode: 'Start' | 'Stop',
): LambdaInvoke => {
  return new LambdaInvoke(alias, {
    retryAttempts: SCHEDULE_TARGET_RETRY_ATTEMPTS,
    maxEventAge: SCHEDULE_TARGET_MAX_EVENT_AGE,
    deadLetterQueue,
    input: ScheduleTargetInput.fromObject({
      Params: {
        TagKey: targetResource.tagKey,
        TagValues: targetResource.tagValues,
        Mode: mode,
      },
    }),
  });
};

/**
 * IAM statement that allows start/stop only on EC2 instances in this account and region
 * whose tags match {@link ConstructResourceTagCriteria}.
 *
 * `tag:GetResources` and `ec2:DescribeInstances` cannot use resource-level ARNs or
 * resource-tag conditions (AWS API limitation). Start/stop are scoped instead so a
 * compromised function cannot start or stop untagged instances.
 *
 * @param scope - Construct used to resolve the stack ARN partition, region, and account.
 * @param targetResource - Tag key and values required on target instances.
 * @returns Policy statement for `ec2:StartInstances` and `ec2:StopInstances`.
 */
const taggedInstanceStartStopStatement = (
  scope: Construct,
  targetResource: ConstructResourceTagCriteria,
): PolicyStatement => {
  const instanceArn = Stack.of(scope).formatArn({
    service: 'ec2',
    resource: 'instance',
    resourceName: '*',
    arnFormat: ArnFormat.SLASH_RESOURCE_NAME,
  });

  return new PolicyStatement({
    sid: 'Ec2StartStopTaggedInstances',
    effect: Effect.ALLOW,
    actions: [
      'ec2:StartInstances',
      'ec2:StopInstances',
    ],
    resources: [instanceArn],
    conditions: {
      StringEquals: {
        [`aws:ResourceTag/${targetResource.tagKey}`]: targetResource.tagValues,
      },
    },
  });
};

/**
 * Provisions EventBridge Scheduler rules and a Durable Execution Lambda that start/stop tagged EC2 instances.
 *
 * Each schedule invokes alias `live` with `Params` (`TagKey`, `TagValues`, `Mode`). The function uses
 * the Resource Groups Tagging API and EC2 APIs. A failed delivery is retried twice and only for
 * 15 minutes, then sent to an SQS dead-letter queue created by this construct. Notification uses
 * {@link EC2InstanceRunningSchedulerProps.notification} (logs only when omitted).
 *
 * Per-instance wait timeouts are configured via {@link EC2InstanceRunningSchedulerProps.resourceWait}
 * and enforced in the handler before the Durable execution timeout. Lambda memory, invoke timeout,
 * and map concurrency are set via {@link EC2InstanceRunningSchedulerProps.runtime}; Durable
 * execution timeout and history retention via {@link EC2InstanceRunningSchedulerProps.durable};
 * log retention via {@link EC2InstanceRunningSchedulerProps.logGroup}. Start/stop IAM is limited
 * to instances tagged as {@link ConstructResourceTagCriteria}. Optional CloudWatch failure
 * detection is available via {@link EC2InstanceRunningSchedulerProps.failureDetection}.
 * Optional Duration saturation alarms are available via {@link EC2InstanceRunningSchedulerProps.saturationDetection}.
 */
export class EC2InstanceRunningScheduler extends Construct {
  /** Failure detection alarms, when {@link EC2InstanceRunningSchedulerProps.failureDetection} is enabled. */
  public readonly failureDetection?: RunningSchedulerFailureDetection;
  /** Saturation detection alarms, when {@link EC2InstanceRunningSchedulerProps.saturationDetection} is enabled. */
  public readonly saturationDetection?: LambdaSaturationDetector;

  /**
   * Defines IAM, logging, optional failure detection alarms, two cron schedules (start/stop),
   * a dead-letter queue for exhausted schedule deliveries, and the bundled running-scheduler Lambda
   * (Node.js, Durable Execution).
   *
   * @param scope - Parent construct.
   * @param id - Construct id.
   * @param props - Target tags, schedules, optional notification channel, schedule enable flag, optional
   *   {@link ResourceWaitLimits}, {@link RunningSchedulerRuntimeProps},
   *   {@link RunningSchedulerDurableProps}, {@link RunningSchedulerLogGroupProps},
   *   optional {@link RunningSchedulerFailureDetectionProps},
   *   and optional {@link RunningSchedulerSaturationDetectionProps}.
   */
  constructor(scope: Construct, id: string, props: EC2InstanceRunningSchedulerProps) {
    super(scope, id);

    ResourceCriteriaValidator.assertTagCriteria(props.targetResource, { propPath: 'targetResource' });
    assertNotification(props.notification);

    const slackSecret = props.notification?.channel === NOTIFICATION_CHANNEL_SLACK
      ? Secret.fromSecretNameV2(this, 'SlackSecret', props.notification.slackSecretName)
      : undefined;

    const maxLoopCount = resolvePositiveInteger(
      'resourceWait.maxLoopCount',
      props.resourceWait?.maxLoopCount,
      DEFAULT_MAX_LOOP_COUNT,
    );
    const maxElapsedSeconds = resolvePositiveInteger(
      'resourceWait.maxElapsedSeconds',
      props.resourceWait?.maxElapsedSeconds,
      DEFAULT_MAX_ELAPSED_SECONDS,
    );
    const statusChangeWaitSeconds = resolvePositiveInteger(
      'resourceWait.statusChangeWaitSeconds',
      props.resourceWait?.statusChangeWaitSeconds,
      DEFAULT_STATUS_CHANGE_WAIT_SECONDS,
    );
    const maxConcurrency = resolvePositiveInteger(
      'runtime.maxConcurrency',
      props.runtime?.maxConcurrency,
      DEFAULT_MAX_CONCURRENCY,
    );
    const memorySize = resolvePositiveInteger(
      'runtime.memorySize',
      props.runtime?.memorySize,
      DEFAULT_LAMBDA_MEMORY_SIZE,
    );
    const lambdaTimeout = props.runtime?.timeout ?? DEFAULT_LAMBDA_TIMEOUT;

    // Durable Functions-based Running Scheduler (previous Step Functions logic implemented in Lambda).
    // Durable Execution requires Node.js 22+.
    const runningScheduleFunctionLogGroup = new LogGroup(this, 'RunningSchedulerFunctionLogGroup', {
      retention: props.logGroup?.retention ?? RetentionDays.THREE_MONTHS,
      removalPolicy: props.logGroup?.removalPolicy ?? RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE,
    });

    const runningScheduleFunction = new RunningSchedulerFunction(this, 'RunningSchedulerFunction', {
      description: 'Starts and stops tagged EC2 instances on EventBridge Scheduler schedules.',
      architecture: Architecture.ARM_64,
      timeout: lambdaTimeout,
      memorySize,
      durableConfig: {
        executionTimeout: props.durable?.executionTimeout ?? DEFAULT_DURABLE_EXECUTION_TIMEOUT,
        retentionPeriod: props.durable?.retentionPeriod ?? DEFAULT_DURABLE_RETENTION_PERIOD,
      },
      environment: {
        ...notificationEnvironment(props.notification),
        [PROCESS_RESOURCE_MAX_LOOP_COUNT_ENV]: String(maxLoopCount),
        [PROCESS_RESOURCE_MAX_ELAPSED_SECONDS_ENV]: String(maxElapsedSeconds),
        [PROCESS_RESOURCE_STATUS_CHANGE_WAIT_SECONDS_ENV]: String(statusChangeWaitSeconds),
        [PROCESS_RESOURCES_MAX_CONCURRENCY_ENV]: String(maxConcurrency),
      },
      ...(slackSecret
        ? {
          paramsAndSecrets: ParamsAndSecretsLayerVersion.fromVersion(ParamsAndSecretsVersions.V1_0_103, {
            // Required by aws-lambda-secret-fetcher (extension HTTP API on localhost; port from PARAMETERS_SECRETS_EXTENSION_HTTP_PORT).
            cacheSize: 500,
            logLevel: ParamsAndSecretsLogLevel.INFO,
          }),
        }
        : {}),
      role: new Role(this, 'RunningSchedulerFunctionRole', {
        description: 'Allows the running scheduler to describe instances, start/stop tagged EC2 instances, and send the configured notification.',
        assumedBy: new ServicePrincipal('lambda.amazonaws.com'),
        managedPolicies: [
          ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
          ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicDurableExecutionRolePolicy'),
        ],
      }),
      logGroup: runningScheduleFunctionLogGroup,
      loggingFormat: LoggingFormat.JSON,
      systemLogLevelV2: SystemLogLevel.INFO,
      applicationLogLevelV2: ApplicationLogLevel.INFO,
    });
    runningScheduleFunction.addToRolePolicy(new PolicyStatement({
      sid: 'GetResources',
      effect: Effect.ALLOW,
      actions: [
        'tag:GetResources',
      ],
      // Resource Groups Tagging API does not support resource-level permissions.
      resources: ['*'],
    }));
    runningScheduleFunction.addToRolePolicy(new PolicyStatement({
      sid: 'Ec2DescribeInstances',
      effect: Effect.ALLOW,
      actions: [
        'ec2:DescribeInstances',
      ],
      // Describe* APIs do not support resource-level permissions or resource-tag conditions.
      resources: ['*'],
    }));
    runningScheduleFunction.addToRolePolicy(
      taggedInstanceStartStopStatement(this, props.targetResource),
    );
    if (slackSecret) {
      slackSecret.grantRead(runningScheduleFunction);
    }
    if (props.notification?.channel === NOTIFICATION_CHANNEL_SNS) {
      props.notification.topic.grantPublish(runningScheduleFunction);
    }
    if (props.notification?.channel === NOTIFICATION_CHANNEL_EVENT_BRIDGE) {
      props.notification.eventBus.grantPutEventsTo(runningScheduleFunction);
    }

    this.failureDetection = createRunningSchedulerFailureDetection(this, 'FailureDetection', {
      failureDetection: props.failureDetection,
      runningScheduleFunction,
      logGroup: runningScheduleFunctionLogGroup,
    });
    this.saturationDetection = createRunningSchedulerSaturationDetection(this, 'SaturationDetection', {
      saturationDetection: props.saturationDetection,
      runningScheduleFunction,
      timeout: lambdaTimeout,
    });

    // See: https://docs.aws.amazon.com/lambda/latest/dg/durable-getting-started-iac.html
    const runningScheduleFunctionAlias = runningScheduleFunction.addAlias('live');

    // One queue for both crons. The schedule input still distinguishes Start from Stop.
    const scheduleDeadLetterQueue = new Queue(this, 'ScheduleDeadLetterQueue', {
      retentionPeriod: SCHEDULE_DEAD_LETTER_RETENTION,
      encryption: QueueEncryption.SQS_MANAGED,
      removalPolicy: RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE,
    });

    // Schedules stay enabled unless the caller sets enableScheduling to false.
    const scheduleEnabled = props.enableScheduling !== false;

    // Durable Functions: Lambda performs tag lookup and instance start/stop in a single run.
    new SchedulerSchedule(this, 'RunningStartSchedule', {
      description: 'running start schedule',
      enabled: scheduleEnabled,
      schedule: ScheduleExpression.cron({
        minute: props.startSchedule?.minute ?? '50',
        hour: props.startSchedule?.hour ?? '7',
        weekDay: props.startSchedule?.week ?? 'MON-FRI',
        timeZone: props.startSchedule?.timezone ?? TimeZone.ETC_UTC,
      }),
      target: scheduleLambdaTarget(
        runningScheduleFunctionAlias,
        scheduleDeadLetterQueue,
        props.targetResource,
        'Start',
      ),
    });

    new SchedulerSchedule(this, 'RunningStopSchedule', {
      description: 'running stop schedule',
      enabled: scheduleEnabled,
      schedule: ScheduleExpression.cron({
        minute: props.stopSchedule?.minute ?? '5',
        hour: props.stopSchedule?.hour ?? '19',
        weekDay: props.stopSchedule?.week ?? 'MON-FRI',
        timeZone: props.stopSchedule?.timezone ?? TimeZone.ETC_UTC,
      }),
      target: scheduleLambdaTarget(
        runningScheduleFunctionAlias,
        scheduleDeadLetterQueue,
        props.targetResource,
        'Stop',
      ),
    });
  }
}
