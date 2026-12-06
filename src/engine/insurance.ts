import { clamp, round2 } from '../money.ts';
import type { InsuranceResult } from '../types.ts';
import type { PayrollRules } from '../rules/types.ts';

export interface InsuranceOptions {
  /**
   * Turn on the levies that sit outside the 11% / 18.75% split (emergency
   * benefits fund, martyrs fund). Defaults to each levy's own default, which
   * is off for both.
   */
  includeExtras?: boolean;
  /** Gross salary for levies charged on the gross rather than the insurable wage. */
  grossSalary?: number;
}

/**
 * Social insurance for one month.
 *
 * The insurable wage is the wage the contributions are charged on, held
 * between the floor and the ceiling the authority announces for the year
 * (Law 148/2019, Article 19 and the annual NOSI notice).
 */
export function calculateSocialInsurance(
  insurableWage: number,
  rules: PayrollRules,
  options: InsuranceOptions = {},
): InsuranceResult {
  const { socialInsurance } = rules;
  const rawBase = round2(insurableWage);
  const base = round2(clamp(rawBase, socialInsurance.minInsurableWage, socialInsurance.maxInsurableWage));

  const branches = socialInsurance.branches.map((branch) => ({
    key: branch.key,
    label: branch.label,
    employee: round2(base * branch.employee),
    employer: round2(base * branch.employer),
  }));

  const employee = round2(branches.reduce((total, branch) => total + branch.employee, 0));
  const employer = round2(branches.reduce((total, branch) => total + branch.employer, 0));

  const extras = socialInsurance.extras
    .filter((extra) => options.includeExtras ?? extra.enabledByDefault)
    .map((extra) => {
      const extraBase = extra.base === 'insurable' ? base : round2(options.grossSalary ?? base);
      return {
        key: extra.key,
        label: extra.label,
        payer: extra.payer,
        amount: round2(extraBase * extra.rate),
        sourceId: extra.sourceId,
      };
    });

  return { base, rawBase, employee, employer, branches, extras };
}
