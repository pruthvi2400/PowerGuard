import test from 'node:test';
import assert from 'node:assert/strict';
import { monthly, monthOf, rupees } from '../src/pages/consumer/monthly.js';

const end = monthOf('2026-01-15T12:00:00Z');
const report = {
  startTime: '2025-12-31T12:00:00Z', restorationTime: '2026-01-01T12:00:00Z',
  durationMinutes: 1440, lossEstimate: { total: '12.01', insurance: {status: 'estimated', recovery: '0.00'} },
};

test('local month uses UTC for naive SQLite dates and respects explicit offsets', () => {
  assert.equal(monthOf('2025-12-31T23:30:00'), monthOf('2026-01-01T05:00:00+05:30'));
});

test('buckets by start month across years, including empty months and excluding outside dates', () => {
  const {rows, total} = monthly([report, {...report, startTime: '2025-07-15T12:00:00Z'},
    {...report, startTime: '2026-02-15T12:00:00Z'}], end, 6);
  assert.deepEqual(rows.map(r => r.count), [0, 0, 0, 0, 1, 0]);
  assert.equal(total.minutes, 1440);
  assert.equal(total.assessed, 1);
  assert.equal(total.recovery, 0n);
});

test('open outages count without adding time or costs and missing data stays distinct from zero', () => {
  const {total} = monthly([{...report, restorationTime: null},
    {...report, durationMinutes: null, lossEstimate: null},
    {...report, durationMinutes: 0, lossEstimate: {total: '0', insurance: {status: 'blocked', recovery: '0'}}}], end, 12);
  assert.deepEqual([total.count, total.restored, total.timed, total.estimates, total.assessed], [3, 2, 1, 1, 0]);
});

test('overlapping losses add exactly in paise beyond safe integer limits', () => {
  const {total} = monthly([report, {...report, lossEstimate: {total: '90071992547409.9'}}], end, 6);
  assert.equal(total.loss, 9007199254742191n);
  assert.equal(rupees(total.loss), '₹9,00,71,99,25,47,421.91');
  assert.equal(total.minutes, 2880);
});
