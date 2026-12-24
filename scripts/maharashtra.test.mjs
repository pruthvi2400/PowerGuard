import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenDelay } from '../src/pages/consumer/maharashtra.js';

const hour = 3600000;
test('MERC limits include the exact deadline and round partial delay hours up', () => {
  for (const [fault, urban, rural] of [
    ['fuse', 3, 18], ['line', 4, 24], ['cable', 8, 48], ['transformer', 18, 48], ['meter', 18, 48],
  ]) {
    for (const [area, limit] of Object.entries({urban, rural})) {
      assert.equal(screenDelay(limit * hour, area, fault).hours, 0);
      assert.equal(screenDelay(limit * hour + 1, area, fault).hours, 1);
      assert.equal(screenDelay((limit + 1) * hour, area, fault).hours, 1);
    }
  }
});

const amount = (tariff, fixed, credited = '0', billing = 'current', monthly = 'standard', hours = 16) =>
  screenDelay(hours * hour, 'urban', 'line', tariff, billing, monthly, fixed, credited).amount;

test('event caps, late payment reduction and remaining monthly allowance', () => {
  assert.equal(amount('ht', '2000'), 1000);
  assert.equal(amount('lt', '2000'), 500);
  assert.equal(amount('lt', '2000', '0', 'late'), 250);
  assert.equal(amount('residential', '150.25', '50'), 250.5);
  assert.equal(amount('hp', '1200'), 300);
  assert.equal(amount('lt', '50', '60'), 0);
});

test('withhold amounts for ambiguous, inconsistent and exceptional cases', () => {
  assert.equal(screenDelay(NaN, 'urban', 'line'), null);
  assert.equal(screenDelay(hour, '', 'line'), null);
  assert.equal(screenDelay(hour, 'urban', 'other'), null);
  assert.equal(amount('lt', ''), undefined);
  assert.equal(amount('lt', '500', '-10'), undefined);
  assert.equal(amount('lt', '500', '0', 'due'), undefined);
  assert.equal(amount('lt', '500', '0', 'current', 'over'), undefined);
  assert.equal(amount('lt', '500', '0', 'current', 'standard', 37), undefined);
});
