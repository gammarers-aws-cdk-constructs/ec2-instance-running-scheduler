/**
 * Plain-text notification copy shared by logs, SNS email, and EventBridge detail.
 *
 * SNS email subscriptions cannot render HTML, so the body is structured text.
 * Emoji match the Slack parent line and per-instance status line.
 */

/** Per-instance result collected for the run summary. */
export const INSTANCE_OUTCOME = Object.freeze({
  SUCCEEDED: 'succeeded',
  SKIPPED: 'skipped',
  FAILED: 'failed',
} as const);

/** Outcome of one instance in {@link NotificationInstance}. */
export type InstanceOutcome = typeof INSTANCE_OUTCOME[keyof typeof INSTANCE_OUTCOME];

/** Fields shared by every instance in a completion notification. */
interface NotificationInstanceFields {
  /** Account id parsed from the instance ARN. */
  readonly account: string;
  /** Region parsed from the instance ARN. */
  readonly region: string;
  /** EC2 instance id. */
  readonly identifier: string;
  /** EC2 state name after processing (for example `running` or `stopped`). */
  readonly status: string;
}

/** Instance that reached the goal state after a start, stop, or wait. */
export interface SucceededNotificationInstance extends NotificationInstanceFields {
  /** Start, stop, or wait changed the instance toward the goal state. */
  readonly outcome: typeof INSTANCE_OUTCOME.SUCCEEDED;
}

/** Instance that was already in the goal state. */
export interface SkippedNotificationInstance extends NotificationInstanceFields {
  /** The first describe already matched the goal state. */
  readonly outcome: typeof INSTANCE_OUTCOME.SKIPPED;
}

/** Instance that did not reach the goal state. */
export interface FailedNotificationInstance extends NotificationInstanceFields {
  /** Processing failed for this instance. */
  readonly outcome: typeof INSTANCE_OUTCOME.FAILED;
  /** Failure text recorded for the summary. */
  readonly errorMessage: string;
}

/** One instance included in a completion notification. */
export type NotificationInstance =
  | SucceededNotificationInstance
  | SkippedNotificationInstance
  | FailedNotificationInstance;

/** Subject line and plain-text body for one scheduler run. */
export interface NotificationText {
  /** Parent line. Also used as the SNS email subject. */
  readonly subject: string;
  /** Instance blocks separated by a blank line. */
  readonly message: string;
}

/** JSON `detail` published to an EventBridge custom bus. */
export interface NotificationEventDetail {
  /** Scheduler mode for this run. */
  readonly mode: 'Start' | 'Stop';
  /** Same text as {@link NotificationText.subject}. */
  readonly subject: string;
  /** Same text as {@link NotificationText.message}. */
  readonly message: string;
  /** Instances included in {@link NotificationEventDetail.message}. */
  readonly instances: readonly NotificationInstance[];
}

/** Emoji and label for a known EC2 state. */
export interface InstanceStatusDisplay {
  /** Status emoji. */
  readonly emoji: string;
  /** Uppercase status label. */
  readonly name: string;
}

const STATE_DISPLAY = Object.freeze([
  Object.freeze({ name: 'RUNNING', emoji: '😆', state: 'running' }),
  Object.freeze({ name: 'STOPPED', emoji: '😴', state: 'stopped' }),
] as const);

const UNKNOWN_STATUS_DISPLAY: InstanceStatusDisplay = { emoji: '❔', name: 'Unknown' };

/**
 * Parent line for a start or stop run.
 *
 * @param mode - Scheduler mode.
 * @returns Slack parent text and SNS email subject.
 */
export const notificationSubject = (mode: 'Start' | 'Stop'): string => {
  if (mode === 'Start') {
    return '😆 Starts the scheduled EC2 Instance.';
  }
  return '🥱 Stops the scheduled EC2 Instance.';
};

/**
 * Emoji and label for an EC2 state name.
 *
 * @param status - EC2 state name.
 * @returns Display for a known state, or a fallback for anything else.
 */
export const instanceStatusDisplay = (status: string): InstanceStatusDisplay => {
  const found = STATE_DISPLAY.find((entry) => entry.state === status);
  if (!found) {
    return UNKNOWN_STATUS_DISPLAY;
  }
  return { emoji: found.emoji, name: found.name };
};

/**
 * Status sentence for one instance in logs, SNS, EventBridge, and Slack.
 *
 * A skipped instance was already in the goal state. A succeeded instance reached that state during this run.
 *
 * @param instance - Instance fields to include.
 * @returns One sentence for the instance outcome.
 */
export const instanceNotificationSentence = (instance: NotificationInstance): string => {
  const display = instanceStatusDisplay(instance.status);
  if (instance.outcome === INSTANCE_OUTCOME.FAILED) {
    return `❌ The scheduled action failed for EC2 Instance ${instance.identifier}.`;
  }
  if (instance.outcome === INSTANCE_OUTCOME.SKIPPED) {
    return `${display.emoji} The EC2 Instance ${instance.identifier} is already ${display.name}.`;
  }
  return `${display.emoji} The status of the EC2 Instance ${instance.identifier} changed to ${display.name} due to the schedule.`;
};

/**
 * One plain-text block for a single instance.
 *
 * @param instance - Instance fields to include.
 * @returns Status sentence plus account, region, identifier, and status. A failed instance also includes the error text.
 */
export const formatInstanceBlock = (instance: NotificationInstance): string => {
  const display = instanceStatusDisplay(instance.status);
  if (instance.outcome === INSTANCE_OUTCOME.FAILED) {
    return [
      instanceNotificationSentence(instance),
      `Account: ${instance.account}`,
      `Region: ${instance.region}`,
      `Identifier: ${instance.identifier}`,
      `Status: ${display.name}`,
      `Error: ${instance.errorMessage}`,
    ].join('\n');
  }
  return [
    instanceNotificationSentence(instance),
    `Account: ${instance.account}`,
    `Region: ${instance.region}`,
    `Identifier: ${instance.identifier}`,
    `Status: ${display.name}`,
  ].join('\n');
};

/**
 * Subject and body for a completed run.
 *
 * @param mode - Scheduler mode.
 * @param instances - Instances that finished processing. Order is preserved.
 * @returns Subject plus instance blocks separated by a blank line.
 */
export const formatNotificationText = (
  mode: 'Start' | 'Stop',
  instances: readonly NotificationInstance[],
): NotificationText => {
  return {
    subject: notificationSubject(mode),
    message: instances.map((instance) => formatInstanceBlock(instance)).join('\n\n'),
  };
};

/**
 * EventBridge detail payload for a completed run.
 *
 * @param mode - Scheduler mode.
 * @param instances - Instances that finished processing.
 * @returns Detail object. The handler JSON-encodes it for `PutEvents`.
 */
export const buildNotificationEventDetail = (
  mode: 'Start' | 'Stop',
  instances: readonly NotificationInstance[],
): NotificationEventDetail => {
  const text = formatNotificationText(mode, instances);
  return {
    mode,
    subject: text.subject,
    message: text.message,
    instances,
  };
};
