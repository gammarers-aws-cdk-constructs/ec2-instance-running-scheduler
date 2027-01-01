/**
 * Pure predicates for the EC2 running scheduler Lambda (no AWS SDK).
 *
 * Required handler limits. The numeric defaults live in `src/settings/consts.ts`.
 */
import {
  DEFAULT_MAX_ELAPSED_SECONDS,
  DEFAULT_MAX_LOOP_COUNT,
  DEFAULT_STATUS_CHANGE_WAIT_SECONDS,
  RESOURCE_WAIT_FAILED_LOG,
} from '../../settings/consts';

/** Value of `Params.Mode` from the EventBridge Scheduler payload. */
export type RunningSchedulerMode = 'Start' | 'Stop';

/** Upper bounds for per-instance stable-state waiting in the running scheduler Lambda handler. */
export interface ResourceWaitLimits {
  /** Maximum describe/wait loop iterations before failing (each loop may include a durable wait). */
  readonly maxLoopCount: number;
  /** Wait budget in seconds, converted to an attempt count with {@link ResourceWaitLimits.statusChangeWaitSeconds}. */
  readonly maxElapsedSeconds: number;
  /** Seconds between describe iterations after start/stop or while transitioning. */
  readonly statusChangeWaitSeconds: number;
}

/** Default wait limits (90 loops × 20s wait ≈ 30 minutes of waits; 30 minutes elapsed). */
export const DEFAULT_RESOURCE_WAIT_LIMITS: ResourceWaitLimits = Object.freeze({
  maxLoopCount: DEFAULT_MAX_LOOP_COUNT,
  maxElapsedSeconds: DEFAULT_MAX_ELAPSED_SECONDS,
  statusChangeWaitSeconds: DEFAULT_STATUS_CHANGE_WAIT_SECONDS,
});

/**
 * Why per-instance waiting stopped with an error.
 *
 * - `MaxLoopCountExceeded` – {@link getWaitAbortReason} hit {@link ResourceWaitLimits.maxLoopCount}.
 * - `MaxElapsedTimeExceeded` – wait attempts reached the budget from {@link ResourceWaitLimits.maxElapsedSeconds}.
 * - `UnexpectedInstanceState` – state is neither stable, actionable, nor a known transition.
 */
export type ResourceWaitFailureReason =
  | 'MaxLoopCountExceeded'
  | 'MaxElapsedTimeExceeded'
  | 'UnexpectedInstanceState';

/**
 * Whether the instance is already in the goal state for the scheduler mode (no start/stop needed).
 *
 * @param mode - `Start` expects `running`; `Stop` expects `stopped`.
 * @param currentState - Instance state from `DescribeInstances` (e.g. `running`, `pending`).
 * @returns `true` when the instance matches the target state for `mode`.
 */
export const isDesiredStableState = (mode: RunningSchedulerMode, currentState: string): boolean =>
  (mode === 'Start' && currentState === 'running') || (mode === 'Stop' && currentState === 'stopped');

/**
 * Whether the instance is in a known transitional state for the scheduler mode.
 *
 * @param mode - `Start` or `Stop`.
 * @param currentState - Instance state from `DescribeInstances`.
 * @returns `true` when the instance is moving toward the goal state for `mode`.
 */
export const isTransitioningState = (mode: RunningSchedulerMode, currentState: string): boolean =>
  (mode === 'Start' && currentState === 'pending') ||
  (mode === 'Stop' && (currentState === 'stopping' || currentState === 'shutting-down'));

/**
 * Attempt budget derived from the wait-second limit and the constant wait interval.
 *
 * @param limits - Configured {@link ResourceWaitLimits}.
 * @returns At least one attempt.
 */
const waitAttemptBudget = (limits: ResourceWaitLimits): number =>
  Math.max(1, Math.ceil(limits.maxElapsedSeconds / limits.statusChangeWaitSeconds));

/**
 * Returns a wait abort reason when loop count or the wait-attempt budget is exhausted.
 *
 * @param loopCount - Zero-based iteration count for the current wait loop.
 * @param limits - Configured {@link ResourceWaitLimits}.
 * @returns Abort reason, or `undefined` when waiting may continue.
 */
export const getWaitAbortReason = (
  loopCount: number,
  limits: ResourceWaitLimits,
): 'MaxLoopCountExceeded' | 'MaxElapsedTimeExceeded' | undefined => {
  if (loopCount >= limits.maxLoopCount) {
    return 'MaxLoopCountExceeded';
  }
  if (loopCount >= waitAttemptBudget(limits)) {
    return 'MaxElapsedTimeExceeded';
  }
  return undefined;
};

/** Inputs for {@link formatResourceWaitFailure}. */
export interface ResourceWaitFailureContext {
  /** EC2 instance id parsed from the target ARN. */
  readonly identifier: string;
  /** Scheduler mode from the invocation payload. */
  readonly mode: RunningSchedulerMode;
  /** Last observed instance state from `DescribeInstances`. */
  readonly currentState: string;
  /** Zero-based wait loop iteration when the failure occurred. */
  readonly loopCount: number;
  /** Active wait limits for limit-related failure messages. */
  readonly limits: ResourceWaitLimits;
}

/**
 * Builds a stable, grep-friendly error message for wait failures.
 *
 * @param reason - Failure category.
 * @param context - Instance id, mode, state, loop count, and limits.
 * @returns Message prefixed with {@link RESOURCE_WAIT_FAILED_LOG} (e.g. `ResourceWaitFailed:MaxLoopCountExceeded: ...`).
 */
export const formatResourceWaitFailure = (
  reason: ResourceWaitFailureReason,
  context: ResourceWaitFailureContext,
): string => {
  const common =
    `identifier=${context.identifier} mode=${context.mode} currentState=${context.currentState} loopCount=${context.loopCount}`;
  if (reason === 'MaxLoopCountExceeded') {
    return `${RESOURCE_WAIT_FAILED_LOG}:MaxLoopCountExceeded: ${common} maxLoopCount=${context.limits.maxLoopCount}`;
  }
  if (reason === 'MaxElapsedTimeExceeded') {
    return `${RESOURCE_WAIT_FAILED_LOG}:MaxElapsedTimeExceeded: ${common} maxElapsedSeconds=${context.limits.maxElapsedSeconds}`;
  }
  return `${RESOURCE_WAIT_FAILED_LOG}:UnexpectedInstanceState: ${common}`;
};

/**
 * Whether `tag:GetResources` has returned its last page.
 *
 * The API omits `PaginationToken` on the last page. An empty token is treated the same way.
 *
 * @param paginationToken - `PaginationToken` from the current `GetResources` response.
 * @returns `true` when the caller should stop reading pages.
 */
export const isLastGetResourcesPage = (paginationToken: string | undefined): boolean =>
  paginationToken === undefined || paginationToken.length === 0;
