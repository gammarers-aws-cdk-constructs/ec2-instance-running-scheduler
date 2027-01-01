import {
  formatResourceWaitFailure,
  getWaitAbortReason,
  isDesiredStableState,
  isLastGetResourcesPage,
  isTransitioningState,
} from '../src/funcs/core/running-scheduler-predicates';

describe('isDesiredStableState', () => {
  it.each([
    ['Start', 'running', true],
    ['Start', 'stopped', false],
    ['Start', 'pending', false],
    ['Stop', 'stopped', true],
    ['Stop', 'running', false],
    ['Stop', 'stopping', false],
  ] as const)('mode %s and state %s -> %s', (mode, currentState, expected) => {
    expect(isDesiredStableState(mode, currentState)).toBe(expected);
  });
});

describe('isTransitioningState', () => {
  it.each([
    ['Start', 'pending', true],
    ['Start', 'running', false],
    ['Stop', 'stopping', true],
    ['Stop', 'shutting-down', true],
    ['Stop', 'stopped', false],
  ] as const)('mode %s and state %s -> %s', (mode, currentState, expected) => {
    expect(isTransitioningState(mode, currentState)).toBe(expected);
  });
});

describe('getWaitAbortReason', () => {
  const limits = { maxLoopCount: 3, maxElapsedSeconds: 100, statusChangeWaitSeconds: 20 };

  it.each([
    [0, undefined],
    [2, undefined],
    [3, 'MaxLoopCountExceeded'],
  ] as const)(
    'loopCount=%i -> %s',
    (loopCount, expected) => {
      expect(getWaitAbortReason(loopCount, limits)).toBe(expected);
    },
  );

  it('aborts when the wait-attempt budget is exhausted', () => {
    expect(getWaitAbortReason(5, { maxLoopCount: 90, maxElapsedSeconds: 100, statusChangeWaitSeconds: 20 })).toBe(
      'MaxElapsedTimeExceeded',
    );
  });
});

describe('isLastGetResourcesPage', () => {
  it.each([
    [undefined, true],
    ['', true],
    ['next-page', false],
  ] as const)('token %s -> %s', (paginationToken, expected) => {
    expect(isLastGetResourcesPage(paginationToken)).toBe(expected);
  });
});

describe('formatResourceWaitFailure', () => {
  const context = {
    identifier: 'i-abc',
    mode: 'Start' as const,
    currentState: 'pending',
    loopCount: 3,
    limits: { maxLoopCount: 90, maxElapsedSeconds: 1800, statusChangeWaitSeconds: 20 },
  };

  it('formats MaxLoopCountExceeded', () => {
    expect(formatResourceWaitFailure('MaxLoopCountExceeded', context)).toBe(
      'ResourceWaitFailed:MaxLoopCountExceeded: identifier=i-abc mode=Start currentState=pending loopCount=3 maxLoopCount=90',
    );
  });

  it('formats MaxElapsedTimeExceeded', () => {
    expect(formatResourceWaitFailure('MaxElapsedTimeExceeded', context)).toBe(
      'ResourceWaitFailed:MaxElapsedTimeExceeded: identifier=i-abc mode=Start currentState=pending loopCount=3 maxElapsedSeconds=1800',
    );
  });

  it('formats UnexpectedInstanceState', () => {
    expect(formatResourceWaitFailure('UnexpectedInstanceState', context)).toContain(
      'ResourceWaitFailed:UnexpectedInstanceState:',
    );
  });
});
