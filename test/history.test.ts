import { describe, expect, it } from 'vitest';

import { nearestDefinedIndex } from '../src/data/history';
import { timeAt } from '../src/utils/time';

describe('nearestDefinedIndex', () => {
  it('picks the point closest to the pointer', () => {
    expect(nearestDefinedIndex([1, 2, 3, 4], 0)).toBe(0);
    expect(nearestDefinedIndex([1, 2, 3, 4], 0.5)).toBe(2);
    expect(nearestDefinedIndex([1, 2, 3, 4], 1)).toBe(3);
  });

  it('skips gaps and falls back to the nearest defined value', () => {
    expect(nearestDefinedIndex([1, 2, undefined, undefined, undefined, undefined], 0.9)).toBe(1);
    expect(nearestDefinedIndex([undefined, undefined, 5, 6], 0)).toBe(2);
  });

  it('returns nothing for an empty or blank series', () => {
    expect(nearestDefinedIndex([], 0.5)).toBeUndefined();
    expect(nearestDefinedIndex([undefined, undefined], 0.5)).toBeUndefined();
  });
});

describe('timeAt', () => {
  it('maps a ratio onto the time window', () => {
    expect(timeAt({ start: 1000, end: 2000 }, 0)).toBe(1000);
    expect(timeAt({ start: 1000, end: 2000 }, 0.25)).toBe(1250);
    expect(timeAt({ start: 1000, end: 2000 }, 1)).toBe(2000);
  });
});
