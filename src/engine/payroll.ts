import { round2, sum } from '../money.ts';
import type {
  EarningInput,
  PayrollInput,
  PayrollLine,
  PayrollResult,
} from '../types.ts';
import type { PayrollRules } from '../rules/types.ts';
import { getRules, validateRules } from '../rules/index.ts';
import { calculateAttendanceDeductions } from './attendance.ts';
import { calculateSocialInsurance } from './insurance.ts';
import { calculateOvertime } from './overtime.ts';
import { calculateSalaryTax } from './tax.ts';

const labelFor = (item: EarningInput, fallbackAr: string): PayrollLine['label'] => ({
  en: item.name,
  ar: item.nameAr ?? fallbackAr,
});

const codeFor = (prefix: string, name: string): string =>
  `${prefix}_${name.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;

/**
 * One month of Egyptian payroll, line by line.
 *
 * @example
 * const result = calculatePayroll({
 *   period: { year: 2026, month: 1 },
 *   employee: { basicSalary: 12000, allowances: [{ name: 'housing', nameAr: 'بدل سكن', amount: 2000 }] },
 *   attendance: { absentDays: 1, lateMinutes: 45 },
 *   overtime: { dayHours: 6, nightHours: 4 },
 *   advances: [{ description: 'advance', amount: 1000 }],
 * });
 * result.totals.net; // what the employee receives
 */
export function calculatePayroll(input: PayrollInput): PayrollResult {
  const { year, month } = input.period;
  if (!Number.isInteger(year) || year < 2000) throw new Error(`Invalid period year: ${String(year)}`);
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error(`Invalid period month: ${String(month)}`);

  const rules: PayrollRules = input.rules ?? getRules(year);
  const warnings: string[] = [];
  for (const problem of validateRules(rules)) warnings.push(`Rule set ${rules.id}: ${problem}`);

  const basic = round2(input.employee.basicSalary);
  if (!(basic > 0)) throw new Error('employee.basicSalary must be greater than zero');

  const allowances = input.employee.allowances ?? [];
  const extras = input.employee.extraEarnings ?? [];

  const earnings: PayrollLine[] = [
    { code: 'BASIC', label: { en: 'Basic salary', ar: 'الراتب الأساسي' }, amount: basic, basis: 'employee.basicSalary' },
  ];
  for (const allowance of allowances) {
    earnings.push({
      code: codeFor('ALLOW', allowance.name),
      label: labelFor(allowance, allowance.name),
      amount: round2(allowance.amount),
      basis: 'employee.allowances',
    });
  }
  for (const extra of extras) {
    earnings.push({
      code: codeFor('EXTRA', extra.name),
      label: labelFor(extra, extra.name),
      amount: round2(extra.amount),
      basis: 'employee.extraEarnings',
    });
  }

  const contractual = sum(earnings.map((line) => line.amount));

  const attendance = calculateAttendanceDeductions({
    basicSalary: basic,
    attendance: input.attendance ?? {},
    rules,
  });
  const overtime = calculateOvertime({
    basicSalary: basic,
    totalWage: contractual,
    overtime: input.overtime,
    rules,
  });

  earnings.push(...overtime.lines);

  const gross = round2(contractual + overtime.total - attendance.total);
  if (gross < 0) warnings.push('Deductions exceed earnings for this month; net pay will be negative.');

  const insurableComponents = [
    { amount: basic, insurable: true },
    ...allowances.map((allowance) => ({ amount: allowance.amount, insurable: allowance.insurable ?? true })),
    ...extras.map((extra) => ({ amount: extra.amount, insurable: extra.insurable ?? true })),
  ];
  const insurableWageRaw = sum(
    insurableComponents.filter((item) => item.insurable).map((item) => item.amount),
  );
  if (rules.policy.insurableWageIncludesOvertime) {
    // Overtime is not part of the insurable wage by default.
    warnings.push('policy.insurableWageIncludesOvertime is on; overtime pay joins the insurance wage.');
  }

  const insurance = calculateSocialInsurance(
    insurableWageRaw + (rules.policy.insurableWageIncludesOvertime ? overtime.total : 0),
    rules,
    { grossSalary: gross },
  );

  if (insurance.rawBase > insurance.base) {
    warnings.push(
      `Insurable wage ${insurance.rawBase} is above the ceiling ${insurance.base}; the excess is not insured.`,
    );
  }
  if (insurance.rawBase < insurance.base) {
    warnings.push(
      `Insurable wage ${insurance.rawBase} is below the floor ${insurance.base}; contributions are charged on the floor.`,
    );
  }

  const employeeExtras = insurance.extras.filter((extra) => extra.payer === 'employee');
  const employerExtras = insurance.extras.filter((extra) => extra.payer === 'employer');

  const nonTaxable = sum(
    [...allowances, ...extras]
      .filter((item) => item.taxable === false)
      .map((item) => item.amount),
  );

  const taxableIncome = round2(
    gross - nonTaxable - insurance.employee - sum(employeeExtras.map((extra) => extra.amount)),
  );

  const tax = calculateSalaryTax({
    monthlyTaxableIncome: taxableIncome,
    monthlyEmployeeInsurance: insurance.employee,
    rules,
  });

  const advances = input.advances ?? [];
  const advancesTotal = sum(advances.map((advance) => round2(advance.amount)));

  const deductions: PayrollLine[] = [
    ...attendance.lines,
    {
      code: 'SI_EMPLOYEE',
      label: { en: 'Social insurance, employee share', ar: 'التأمينات الاجتماعية - حصة العامل' },
      amount: insurance.employee,
      basis: 'socialInsurance.employeeRate',
    },
    ...employeeExtras.map((extra) => ({
      code: codeFor('EXTRA_DEDUCTION', extra.key),
      label: extra.label,
      amount: extra.amount,
      basis: extra.sourceId,
    })),
    {
      code: 'INCOME_TAX',
      label: { en: 'Salary income tax', ar: 'ضريبة كسب العمل' },
      amount: tax.monthlyTax,
      basis: 'incomeTax.brackets',
    },
    ...advances.map((advance, index) => ({
      code: `ADVANCE_${index + 1}`,
      label: {
        en: advance.description ? `Advance: ${advance.description}` : 'Advance / loan instalment',
        ar: advance.description ? `سلفة: ${advance.description}` : 'قسط سلفة',
      },
      amount: round2(advance.amount),
      basis: 'advances',
    })),
  ];

  const employerContributions: PayrollLine[] = [
    {
      code: 'SI_EMPLOYER',
      label: { en: 'Social insurance, employer share', ar: 'التأمينات الاجتماعية - حصة صاحب العمل' },
      amount: insurance.employer,
      basis: 'socialInsurance.employerRate',
    },
    ...employerExtras.map((extra) => ({
      code: codeFor('EMPLOYER_EXTRA', extra.key),
      label: extra.label,
      amount: extra.amount,
      basis: extra.sourceId,
    })),
  ];

  const totalEmployeeDeductions = sum(deductions.map((line) => line.amount));
  const net = round2(gross - totalEmployeeDeductions);
  const employerCost = round2(gross + sum(employerContributions.map((line) => line.amount)));

  return {
    rules: { id: rules.id, effectiveFrom: rules.effectiveFrom, effectiveTo: rules.effectiveTo },
    currency: 'EGP',
    period: { year, month },
    earnings,
    deductions,
    employerContributions,
    totals: {
      gross,
      insurableWage: insurance.base,
      taxableIncome,
      employeeInsurance: insurance.employee,
      employerInsurance: insurance.employer,
      incomeTax: tax.monthlyTax,
      totalEmployeeDeductions,
      net,
      employerCost,
    },
    insurance,
    tax,
    attendance,
    overtime,
    warnings,
  };
}
