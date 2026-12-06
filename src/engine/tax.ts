import { round2, roundDownTo } from '../money.ts';
import type { TaxBracketAmount, TaxResult } from '../types.ts';
import type { PayrollRules } from '../rules/types.ts';

export interface SalaryTaxInput {
  /** Monthly income after the non-taxable items and the employee insurance share. */
  monthlyTaxableIncome: number;
  /** Employee social insurance for the same month; it is deductible. */
  monthlyEmployeeInsurance: number;
  rules: PayrollRules;
  /** Months of income the month stands for. Default 12. */
  monthsInYear?: number;
}

/**
 * Salary tax for one month, computed the way the Tax Authority describes it:
 * annualise the monthly income, deduct the employee's social insurance and the
 * annual personal exemption, apply the brackets to the annual net income, then
 * divide by twelve.
 *
 * Sources: Income Tax Law 91/2005 Articles 8 and 13 as replaced by Law 7/2024,
 * and the Tax Authority's own FAQ on salary tax.
 */
export function calculateSalaryTax(input: SalaryTaxInput): TaxResult {
  const months = input.monthsInYear ?? 12;
  const { incomeTax } = input.rules;

  const annualGrossTaxable = round2(input.monthlyTaxableIncome * months);
  const annualEmployeeInsurance = round2(input.monthlyEmployeeInsurance * months);
  const annualPersonalExemption = incomeTax.personalExemption;

  const beforeRounding = annualGrossTaxable - annualEmployeeInsurance - annualPersonalExemption;
  // Article 8: annual net income is rounded down to the nearest 10 EGP.
  const annualTaxableIncome = beforeRounding <= 0 ? 0 : roundDownTo(beforeRounding, incomeTax.annualNetRoundingTo);

  const brackets: TaxBracketAmount[] = [];
  let from = 0;
  let annualTax = 0;

  for (const bracket of incomeTax.brackets) {
    const to = bracket.upTo;
    const upper = to === null ? Number.POSITIVE_INFINITY : to;
    const taxableAmount = Math.max(0, Math.min(annualTaxableIncome, upper) - from);
    const tax = round2(taxableAmount * bracket.rate);
    brackets.push({ from, to, rate: bracket.rate, taxableAmount, tax });
    annualTax += tax;
    if (to !== null) from = to;
    if (annualTaxableIncome <= from) break;
  }

  annualTax = round2(annualTax);

  return {
    annualGrossTaxable,
    annualEmployeeInsurance,
    annualPersonalExemption,
    annualTaxableIncome,
    annualTax,
    monthlyTax: round2(annualTax / months),
    brackets,
  };
}
