import { type Duration } from 'aws-cdk-lib';
import { type IFunction } from 'aws-cdk-lib/aws-lambda';
import { type ITopic } from 'aws-cdk-lib/aws-sns';
import { Construct } from 'constructs';
import { LambdaSaturationDetector } from 'lambda-saturation-detector';

/** p95 Duration alarm fires at this fraction of the function timeout. */
const DURATION_P95_TIMEOUT_RATIO = 0.8;

/** p99 Duration alarm fires at this fraction of the function timeout. */
const DURATION_P99_TIMEOUT_RATIO = 0.9;

/**
 * Opt-in saturation detection for the EC2 instance running scheduler.
 *
 * Pass as `EC2InstanceRunningSchedulerProps.saturationDetection`.
 */
export interface RunningSchedulerSaturationDetectionProps {
  /** When `true`, creates the Duration saturation alarms. */
  readonly enabled?: boolean;
  /** Existing SNS topic for alarm actions. When omitted, alarms have no SNS actions. */
  readonly alarmTopic?: ITopic;
}

/**
 * Props accepted by {@link createRunningSchedulerSaturationDetection}.
 */
interface CreateRunningSchedulerSaturationDetectionProps {
  /** Saturation detection options; alarms are created only when {@link RunningSchedulerSaturationDetectionProps.enabled} is true. */
  readonly saturationDetection?: RunningSchedulerSaturationDetectionProps;
  /** Running scheduler Lambda to monitor. */
  readonly runningScheduleFunction: IFunction;
  /** Invoke timeout used to compute the Duration alarm thresholds. */
  readonly timeout: Duration;
}

/**
 * Creates saturation detection alarms when enabled in props.
 *
 * Duration alarms watch each invocation interval that is not suspended on a durable wait.
 * They do not measure durable `executionTimeout`. The p95 threshold is the function
 * timeout multiplied by {@link DURATION_P95_TIMEOUT_RATIO} (0.8). The p99 threshold
 * is the function timeout multiplied by {@link DURATION_P99_TIMEOUT_RATIO} (0.9).
 *
 * @param scope - Parent construct.
 * @param id - Construct id.
 * @param props - Lambda, timeout, and optional alarm configuration.
 * @returns Saturation detector, or undefined when disabled.
 */
export const createRunningSchedulerSaturationDetection = (
  scope: Construct,
  id: string,
  props: CreateRunningSchedulerSaturationDetectionProps,
): LambdaSaturationDetector | undefined => {
  if (props.saturationDetection?.enabled !== true) {
    return undefined;
  }

  return new LambdaSaturationDetector(scope, id, {
    alarmTopic: props.saturationDetection.alarmTopic,
    lambdaFunction: props.runningScheduleFunction,
    durationNearTimeout: {
      timeout: props.timeout,
      p95Ratio: DURATION_P95_TIMEOUT_RATIO,
      p99Ratio: DURATION_P99_TIMEOUT_RATIO,
    },
  });
};
