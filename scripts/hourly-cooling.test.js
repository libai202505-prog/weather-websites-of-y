import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hourlyCooling } from './hourly-cooling.js';

const before = { updateTime: '2026-12-01T14:05+08:00', feelsLike: '26' };
const current = (obsTime, feelsLike = '13') => ({ obsTime, feelsLike });

test('rejects the published 21 h 32 min Wuhan pair', () => {
  assert.equal(hourlyCooling(before, current('2026-12-02T11:37+08:00')), null);
});

test('compares real elapsed time, including offset and zero degrees', () => {
  assert.deepEqual(hourlyCooling({ ...before, feelsLike: '0' }, current('2026-12-01T07:05Z', '-5')),
    { drop: 5, elapsedMinutes: 60 });
});

test('accepts 45–75 minutes and rejects intervals outside that window', () => {
  for (const [time, expected] of [['14:49', null], ['14:50', 45], ['15:20', 75], ['15:21', null]]) {
    assert.equal(hourlyCooling(before, current(`2026-12-01T${time}+08:00`))?.elapsedMinutes ?? null, expected);
  }
});

test('rejects missing, ambiguous, duplicate or reversed timestamps', () => {
  for (const time of [undefined, 'bad', '2026-12-01T15:05', before.updateTime, '2026-12-01T13:05+08:00']) {
    assert.equal(hourlyCooling(before, current(time)), null);
  }
  assert.equal(hourlyCooling(undefined, current('2026-12-01T15:05+08:00')), null);
});

test('rejects invalid values and does not flag unchanged or warming readings', () => {
  for (const value of [null, false, '', ' ', 'x', '13x', 'Infinity', '26', '27']) {
    assert.equal(hourlyCooling(before, current('2026-12-01T15:05+08:00', value)), null);
  }
});
