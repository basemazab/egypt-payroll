import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEndOfServiceGratuity } from '../src/engine/gratuity.ts';

test('fixed-term contract ended by the employer: one month per year', () => {
  const result = calculateEndOfServiceGratuity({
    reason: 'fixed-term-employer-termination',
    yearsOfService: 8,
    lastMonthlyWage: 15000,
  });
  assert.equal(result.amount, 120000);
  assert.equal(result.rule.sourceId, 'labor-law-154');
});

test('economic termination: one month for the first five years, one and a half after', () => {
  const result = calculateEndOfServiceGratuity({
    reason: 'economic-termination',
    yearsOfService: 8,
    lastMonthlyWage: 15000,
  });
  assert.equal(result.amount, 142500);
  assert.deepEqual(
    result.tiers.map((tier) => [tier.monthsPerYear, tier.amount]),
    [
      [1, 75000],
      [1.5, 67500],
    ],
  );
});

test('service beyond 60: half a month for the first five years', () => {
  const result = calculateEndOfServiceGratuity({
    reason: 'after-retirement-age',
    yearsOfService: 8,
    lastMonthlyWage: 15000,
  });
  assert.equal(result.amount, 82500);
});

test('a short service only fills the first tier', () => {
  const result = calculateEndOfServiceGratuity({
    reason: 'economic-termination',
    yearsOfService: 3,
    lastMonthlyWage: 10000,
  });
  assert.equal(result.amount, 30000);
  assert.equal(result.tiers.length, 1);
});

test('fractional years are kept', () => {
  const result = calculateEndOfServiceGratuity({
    reason: 'fixed-term-employer-termination',
    yearsOfService: 2.5,
    lastMonthlyWage: 8000,
  });
  assert.equal(result.amount, 20000);
});
