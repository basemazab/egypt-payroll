import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSalaryTax } from '../src/engine/tax.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';

/** Build an input that lands exactly on an annual taxable income. */
const atAnnualTaxable = (annualTaxable: number, employeeInsurance = 0) =>
  calculateSalaryTax({
    monthlyTaxableIncome: (annualTaxable + egypt2026.incomeTax.personalExemption) / 12,
    monthlyEmployeeInsurance: employeeInsurance,
    rules: egypt2026,
  });

test('income under the exemption pays no tax', () => {
  const result = calculateSalaryTax({
    monthlyTaxableIncome: 1703,
    monthlyEmployeeInsurance: 297,
    rules: egypt2026,
  });
  assert.equal(result.annualTaxableIncome, 0);
  assert.equal(result.annualTax, 0);
  assert.equal(result.monthlyTax, 0);
});

test('the 11% employee share is deducted before the tax', () => {
  const result = calculateSalaryTax({
    monthlyTaxableIncome: 28163,
    monthlyEmployeeInsurance: 1837,
    rules: egypt2026,
  });
  assert.equal(result.annualGrossTaxable, 337956);
  assert.equal(result.annualEmployeeInsurance, 22044);
  assert.equal(result.annualPersonalExemption, 20000);
  assert.equal(result.annualTaxableIncome, 295910);
  assert.equal(result.annualTax, 51329.75);
  assert.equal(result.monthlyTax, 4277.48);
});

test('annual net income is rounded down to the nearest 10 EGP', () => {
  const result = calculateSalaryTax({
    monthlyTaxableIncome: 10001,
    monthlyEmployeeInsurance: 0,
    rules: egypt2026,
  });
  assert.equal(result.annualTaxableIncome, 100010);
});

test('each bracket boundary produces the documented cumulative tax', () => {
  const cases: Array<[number, number]> = [
    [40000, 0],
    [55000, 1500],
    [70000, 3750],
    [200000, 29750],
    [400000, 74750],
    [1200000, 274750],
    [1200010, 274752.75],
  ];
  for (const [taxable, expected] of cases) {
    const result = atAnnualTaxable(taxable);
    assert.equal(result.annualTaxableIncome, taxable, `taxable base for ${taxable}`);
    assert.equal(result.annualTax, expected, `annual tax at ${taxable}`);
  }
});

test('the bracket breakdown accounts for the whole annual tax', () => {
  const result = atAnnualTaxable(295910);
  const fromBrackets = Number(result.brackets.reduce((total, bracket) => total + bracket.tax, 0).toFixed(2));
  assert.equal(fromBrackets, result.annualTax);
  assert.equal(result.brackets.length, 5);
});
