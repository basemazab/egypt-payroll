import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePayroll } from '../src/engine/payroll.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';

const january2026 = { year: 2026, month: 1 };

test('a full month with allowances, absence, lateness, overtime and an advance', () => {
  const result = calculatePayroll({
    period: january2026,
    employee: {
      basicSalary: 12000,
      allowances: [{ name: 'housing', nameAr: 'بدل سكن', amount: 2000 }],
    },
    attendance: { absentDays: 1, lateMinutes: 45 },
    overtime: { dayHours: 6, nightHours: 4 },
    advances: [{ description: 'advance', amount: 1000 }],
  });

  assert.equal(result.rules.id, 'eg-2026');
  assert.equal(result.totals.gross, 14307.5);
  assert.equal(result.totals.insurableWage, 14000);
  assert.equal(result.totals.employeeInsurance, 1540);
  assert.equal(result.totals.employerInsurance, 2625);
  assert.equal(result.totals.taxableIncome, 12767.5);
  assert.equal(result.tax.annualTaxableIncome, 114730);
  assert.equal(result.totals.incomeTax, 1058);
  assert.equal(result.totals.totalEmployeeDeductions, 4035.5);
  assert.equal(result.totals.net, 10272);
  assert.equal(result.totals.employerCost, 16932.5);

  const codes = result.earnings.map((line) => line.code);
  assert.deepEqual(codes, ['BASIC', 'ALLOW_HOUSING', 'OT_DAY', 'OT_NIGHT']);
  const deductionCodes = result.deductions.map((line) => line.code);
  assert.deepEqual(deductionCodes, ['ABSENCE', 'LATENESS', 'SI_EMPLOYEE', 'INCOME_TAX', 'ADVANCE_1']);
});

test('a wage under the insurance floor is insured on the floor', () => {
  const result = calculatePayroll({
    period: january2026,
    employee: { basicSalary: 2000 },
  });
  assert.equal(result.totals.insurableWage, 2700);
  assert.equal(result.totals.employeeInsurance, 297);
  assert.equal(result.totals.incomeTax, 0);
  assert.equal(result.totals.net, 1703);
  assert.equal(result.totals.employerCost, 2506.25);
  assert.ok(result.warnings.some((warning) => warning.includes('below the floor')));
});

test('a wage over the insurance ceiling is insured on the ceiling', () => {
  const result = calculatePayroll({
    period: january2026,
    employee: { basicSalary: 30000 },
  });
  assert.equal(result.totals.insurableWage, 16700);
  assert.equal(result.totals.employeeInsurance, 1837);
  assert.equal(result.totals.employerInsurance, 3131.25);
  assert.equal(result.totals.incomeTax, 4277.48);
  assert.equal(result.totals.net, 23885.52);
  assert.equal(result.totals.employerCost, 33131.25);
  assert.ok(result.warnings.some((warning) => warning.includes('above the ceiling')));
});

test('a non-taxable allowance stays out of the tax base but stays insured', () => {
  const result = calculatePayroll({
    period: january2026,
    employee: {
      basicSalary: 12000,
      allowances: [{ name: 'meal', amount: 1000, taxable: false }],
    },
  });
  assert.equal(result.totals.insurableWage, 13000);
  assert.equal(result.totals.taxableIncome, 13000 - 1000 - 1430);
});

test('2025 falls back to the 2025 rule set', () => {
  const result = calculatePayroll({
    period: { year: 2025, month: 6 },
    employee: { basicSalary: 12000 },
  });
  assert.equal(result.rules.id, 'eg-2025');
  assert.equal(result.totals.employeeInsurance, 1320);
});

test('a year with no built-in rules fails loudly instead of guessing', () => {
  assert.throws(
    () => calculatePayroll({ period: { year: 2029, month: 1 }, employee: { basicSalary: 10000 } }),
    /No built-in payroll rules for 2029/,
  );
});

test('an explicit rule set overrides the year lookup', () => {
  const custom = { ...egypt2026, id: 'eg-test' };
  const result = calculatePayroll({
    period: { year: 2029, month: 1 },
    employee: { basicSalary: 10000 },
    rules: custom,
  });
  assert.equal(result.rules.id, 'eg-test');
  assert.equal(result.totals.employeeInsurance, 1100);
});

test('a bad period is rejected', () => {
  assert.throws(
    () => calculatePayroll({ period: { year: 2026, month: 13 }, employee: { basicSalary: 5000 } }),
    /Invalid period month/,
  );
  assert.throws(
    () => calculatePayroll({ period: { year: 2026, month: 1 }, employee: { basicSalary: 0 } }),
    /basicSalary must be greater than zero/,
  );
});
