import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSocialInsurance } from '../src/engine/insurance.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';
import { egypt2025 } from '../src/rules/egypt-2025.ts';

test('contributions on a wage inside the limits use the full 11% / 18.75%', () => {
  const result = calculateSocialInsurance(14000, egypt2026);
  assert.equal(result.base, 14000);
  assert.equal(result.employee, 1540);
  assert.equal(result.employer, 2625);
  assert.equal(result.employee + result.employer, 4165);
});

test('branches add up to the headline rates', () => {
  const result = calculateSocialInsurance(14000, egypt2026);
  const employee = result.branches.reduce((total, branch) => total + branch.employee, 0);
  const employer = result.branches.reduce((total, branch) => total + branch.employer, 0);
  assert.equal(Number(employee.toFixed(2)), 1540);
  assert.equal(Number(employer.toFixed(2)), 2625);
});

test('a wage below the floor is insured on the floor', () => {
  const result = calculateSocialInsurance(2000, egypt2026);
  assert.equal(result.rawBase, 2000);
  assert.equal(result.base, 2700);
  assert.equal(result.employee, 297);
  assert.equal(result.employer, 506.25);
});

test('a wage above the ceiling is insured on the ceiling', () => {
  const result = calculateSocialInsurance(30000, egypt2026);
  assert.equal(result.base, 16700);
  assert.equal(result.employee, 1837);
  assert.equal(result.employer, 3131.25);
});

test('the optional levies are off unless asked for', () => {
  assert.deepEqual(calculateSocialInsurance(12000, egypt2026).extras, []);

  const withExtras = calculateSocialInsurance(12000, egypt2026, { includeExtras: true, grossSalary: 12000 });
  const byKey = Object.fromEntries(withExtras.extras.map((extra) => [extra.key, extra]));
  assert.equal(byKey['emergency-fund']?.amount, 120);
  assert.equal(byKey['martyrs-fund']?.amount, 6);
  assert.equal(byKey['emergency-fund']?.payer, 'employer');
  assert.equal(byKey['martyrs-fund']?.payer, 'employee');
});

test('2025 uses the 2025 limits', () => {
  const result = calculateSocialInsurance(30000, egypt2025);
  assert.equal(result.base, 14500);
  assert.equal(result.employee, 1595);
  assert.equal(result.employer, 2718.75);
});
