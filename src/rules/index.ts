import type { PayrollRules } from './types.ts';
import { egypt2025 } from './egypt-2025.ts';
import { egypt2026 } from './egypt-2026.ts';

export type { PayrollRules } from './types.ts';
export { egypt2025, egypt2026 };

/** Every rule set shipped with the package, newest first. */
export const builtInRules: readonly PayrollRules[] = [egypt2026, egypt2025];

/**
 * Return the built-in rule set that covers a calendar year.
 *
 * Throws when no rule set exists for the year, rather than guessing: the
 * social insurance limits are re-announced every January and the tax brackets
 * move with each amending law. Pass `rules` yourself to cover a new year.
 */
export function getRules(year: number): PayrollRules {
  const match = builtInRules.find((rules) => {
    const from = Number(rules.effectiveFrom.slice(0, 4));
    const to = rules.effectiveTo ? Number(rules.effectiveTo.slice(0, 4)) : Number.POSITIVE_INFINITY;
    return year >= from && year <= to;
  });
  if (!match) {
    const known = builtInRules.map((rules) => rules.id).join(', ');
    throw new Error(
      `No built-in payroll rules for ${year}. Known rule sets: ${known}. ` +
        'Pass a `rules` object (see docs/adding-a-year.md) to calculate this year.',
    );
  }
  return match;
}

/**
 * Sanity check a rule set: the branch rates have to add up to the headline
 * rates, and the brackets have to be ordered and open-ended.
 */
export function validateRules(rules: PayrollRules): string[] {
  const problems: string[] = [];
  const employeeSum = rules.socialInsurance.branches.reduce((total, b) => total + b.employee, 0);
  const employerSum = rules.socialInsurance.branches.reduce((total, b) => total + b.employer, 0);

  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
  if (!near(employeeSum, rules.socialInsurance.employeeRate)) {
    problems.push(
      `Social insurance branches add up to ${(employeeSum * 100).toFixed(4)}% for the employee, but employeeRate is ${(rules.socialInsurance.employeeRate * 100).toFixed(4)}%.`,
    );
  }
  if (!near(employerSum, rules.socialInsurance.employerRate)) {
    problems.push(
      `Social insurance branches add up to ${(employerSum * 100).toFixed(4)}% for the employer, but employerRate is ${(rules.socialInsurance.employerRate * 100).toFixed(4)}%.`,
    );
  }
  if (rules.socialInsurance.minInsurableWage >= rules.socialInsurance.maxInsurableWage) {
    problems.push('minInsurableWage must be below maxInsurableWage.');
  }

  let previous = 0;
  rules.incomeTax.brackets.forEach((bracket, index) => {
    if (bracket.upTo !== null) {
      if (bracket.upTo <= previous) {
        problems.push(`Income tax bracket ${index} does not move upward (${bracket.upTo}).`);
      }
      previous = bracket.upTo;
    } else if (index !== rules.incomeTax.brackets.length - 1) {
      problems.push('Only the last income tax bracket may be open-ended.');
    }
  });

  if (rules.policy.dailyWageDivisor <= 0) problems.push('dailyWageDivisor must be positive.');
  if (rules.policy.hoursPerDay <= 0) problems.push('hoursPerDay must be positive.');

  return problems;
}
