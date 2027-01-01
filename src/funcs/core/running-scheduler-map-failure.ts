/**
 * Pure helpers for a durable `map` of scheduler instances.
 *
 * The handler continues after an item failure so the summary can include every instance.
 * These functions shape completion, failed names, and the per-instance failure record.
 */

/** Stop the map at the first failed item. */
export const MAP_COMPLETION_FAIL_FAST = 'FAIL_FAST';

/** Keep processing remaining items after a failure. */
export const MAP_COMPLETION_CONTINUE = 'CONTINUE';

/** Whether the map stops at the first failure or continues. */
export type MapCompletion = typeof MAP_COMPLETION_FAIL_FAST | typeof MAP_COMPLETION_CONTINUE;

/** How many failed instance ids a summary line lists. The log still has every id. */
export const MAP_FAILURE_NAME_LIMIT = 10;

/**
 * SDK `completionConfig` for one map completion mode.
 *
 * Fail-fast leaves the SDK default. Continue waits for every item.
 *
 * @param completion - {@link MAP_COMPLETION_FAIL_FAST} or {@link MAP_COMPLETION_CONTINUE}.
 * @returns `undefined` for fail-fast, or a config that tolerates every failure.
 */
export const mapCompletionConfig = (
  completion: MapCompletion,
): { readonly toleratedFailurePercentage: number } | undefined => {
  if (completion === MAP_COMPLETION_CONTINUE) {
    return { toleratedFailurePercentage: 100 };
  }
  return undefined;
};

/**
 * Whether the map recorded at least one failed item.
 *
 * @param failureCount - Failed items on the batch result. This is not the size of the input list.
 * @returns `true` when the summary must include failed instances.
 */
export const hasMapItemFailure = (failureCount: number): boolean => failureCount > 0;

/**
 * How many inputs were never recorded because the map stopped early.
 *
 * A recorded count larger than the input counts as zero. In-flight items that the
 * batch still lists count as recorded.
 *
 * @param inputCount - Instances passed to `map`.
 * @param recordedCount - Items present on the batch result.
 * @returns Inputs that do not appear in the batch result.
 */
export const notStartedMapCount = (inputCount: number, recordedCount: number): number =>
  Math.max(0, inputCount - recordedCount);

/** Failed names split between the thrown message and the count left out of it. */
export interface MapFailureMessageNames {
  /** Instance ids included in the thrown message, in the given order. */
  readonly listed: readonly string[];
  /** How many failed ids were left out of {@link MapFailureMessageNames.listed}. */
  readonly omittedCount: number;
}

/**
 * Keeps the first `limit` failed names for the thrown message.
 *
 * @param names - Failed instance ids, already ordered.
 * @param limit - Maximum names to include. Zero lists none.
 * @returns The listed names and how many were omitted.
 */
export const namesForMapFailureMessage = (
  names: readonly string[],
  limit: number,
): MapFailureMessageNames => ({
  listed: names.slice(0, Math.max(0, limit)),
  omittedCount: Math.max(0, names.length - Math.max(0, limit)),
});

/**
 * Instance id from a target ARN, or the whole string when it has no slash.
 *
 * @param targetResource - EC2 instance ARN, or a bare instance id.
 * @returns The last path segment. A trailing slash yields an empty string.
 */
export const instanceIdFromTargetArn = (targetResource: string): string => {
  const slash = targetResource.lastIndexOf('/');
  if (slash === -1) {
    return targetResource;
  }
  return targetResource.slice(slash + 1);
};

/**
 * Resolves failed map indexes to instance ids.
 *
 * @param targets - ARNs passed to `map`, in input order.
 * @param indexes - Indexes of failed items.
 * @returns One name per index. A missing target becomes the decimal index.
 */
export const failedInstanceIds = (
  targets: readonly string[],
  indexes: readonly number[],
): readonly string[] => indexes.map((index) => {
  const target = targets[index];
  if (target === undefined) {
    return String(index);
  }
  return instanceIdFromTargetArn(target);
});

/**
 * Builds the log text for map item failures.
 *
 * @param names - Every failed instance id, in index order.
 * @param notStarted - Inputs the map did not record.
 * @param firstErrorMessage - Message of the first failed item. Omitted from the text when empty.
 * @returns `MapFailed: names=... omittedNames=... notStarted=...` plus the child message when present.
 */
export const formatMapFailure = (
  names: readonly string[],
  notStarted: number,
  firstErrorMessage: string,
): string => {
  const { listed, omittedCount } = namesForMapFailureMessage(names, MAP_FAILURE_NAME_LIMIT);
  const summary = `MapFailed: names=${listed.join(',')} omittedNames=${omittedCount} notStarted=${notStarted}`;
  if (firstErrorMessage === '') {
    return summary;
  }
  return `${summary} ${firstErrorMessage}`;
};

/** Account, region, and instance id parsed from a target ARN. */
export interface TargetInstanceLocation {
  /** EC2 instance id. */
  readonly identifier: string;
  /** Account id, or empty when the target is not a full ARN. */
  readonly account: string;
  /** Region, or empty when the target is not a full ARN. */
  readonly region: string;
}

/**
 * Parses account, region, and instance id from a target ARN.
 *
 * @param targetResource - EC2 instance ARN, or a bare instance id.
 * @returns Location fields used in the run summary.
 */
export const targetInstanceLocation = (targetResource: string): TargetInstanceLocation => {
  const arnParts = targetResource.split(':');
  return {
    identifier: instanceIdFromTargetArn(targetResource),
    account: arnParts[4] ?? '',
    region: arnParts[3] ?? '',
  };
};

/** One map result placed back in input order. */
export interface IndexedMapResult<T> {
  /** Index in the map input list. */
  readonly index: number;
  /** Value recorded for that index. */
  readonly result: T;
}

/**
 * Merges succeeded and failed map items into input order.
 *
 * Missing indexes are omitted. Continue mode records every input, so a gap means the item was not started.
 *
 * @param inputCount - Instances passed to `map`.
 * @param items - Succeeded and failed items with their input indexes.
 * @returns Results in input order.
 */
export const mergeMapInstanceResults = <T>(
  inputCount: number,
  items: readonly IndexedMapResult<T>[],
): readonly T[] => {
  const byIndex = new Map<number, T>();
  for (const item of items) {
    byIndex.set(item.index, item.result);
  }
  const merged: T[] = [];
  for (let index = 0; index < inputCount; index += 1) {
    const result = byIndex.get(index);
    if (result === undefined) {
      continue;
    }
    merged.push(result);
  }
  return merged;
};
