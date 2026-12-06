import type { PayrollRules } from './rules/types.ts';

export type WageBase = 'basic' | 'total';

export interface BilingualLabel {
  en: string;
  ar: string;
}

/** One row of the calculation breakdown. */
export interface PayrollLine {
  code: string;
  label: BilingualLabel;
  amount: number;
  /** Where the number comes from: a rule source id or a policy key. */
  basis: string;
}

/** An earning item on the employee's contract or month. */
export interface EarningInput {
  /** Stable name used in the breakdown, e.g. "housing". */
  name: string;
  nameAr?: string;
  amount: number;
  /** Included in the social insurance wage. Default true. */
  insurable?: boolean;
  /** Included in the income tax base. Default true. */
  taxable?: boolean;
}

export interface EmployeeInput {
  /** Contractual basic monthly salary. */
  basicSalary: number;
  /** Regular allowances: housing, transport, phone, ... */
  allowances?: EarningInput[];
  /** One-off or monthly extras: bonus, commission, ... */
  extraEarnings?: EarningInput[];
}

export interface PayrollPeriod {
  year: number;
  /** 1-12. */
  month: number;
}

export interface AttendanceInput {
  /** Days the employee was scheduled to work in the month. */
  scheduledWorkDays?: number;
  /** Days actually paid (worked plus paid leave). */
  paidDays?: number;
  /** Unpaid absent days. */
  absentDays?: number;
  /** Unpaid leave days (approved but unpaid). */
  unpaidLeaveDays?: number;
  /** Minutes late, summed over the month. */
  lateMinutes?: number;
  /** Minutes of early leave, summed over the month. */
  earlyLeaveMinutes?: number;
  /** Minutes ignored before lateness is deducted. Defaults to the rule set. */
  graceMinutes?: number;
  /** Multiplier on the absence deduction. Defaults to the rule set. */
  absenceMultiplier?: number;
  /** Multiplier on the lateness deduction. Defaults to the rule set. */
  lateMultiplier?: number;
}

export interface OvertimeInput {
  /** Extra daytime hours. */
  dayHours?: number;
  /** Extra night hours. */
  nightHours?: number;
  /** Hours worked on the weekly rest day. */
  restDayHours?: number;
  /** Hours worked on an official holiday. */
  holidayHours?: number;
}

export interface AdvanceInput {
  description?: string;
  amount: number;
}

export interface PayrollInput {
  period: PayrollPeriod;
  employee: EmployeeInput;
  attendance?: AttendanceInput;
  overtime?: OvertimeInput;
  /** Advances, loans and other post-tax deductions for this month. */
  advances?: AdvanceInput[];
  /** Override the built-in rule set for the period. */
  rules?: PayrollRules;
}

export interface InsuranceBranchAmount {
  key: string;
  label: BilingualLabel;
  employee: number;
  employer: number;
}

export interface InsuranceExtraAmount {
  key: string;
  label: BilingualLabel;
  payer: 'employee' | 'employer';
  amount: number;
  sourceId: string;
}

export interface InsuranceResult {
  /** The wage the contributions were calculated on, after the min/max clamp. */
  base: number;
  /** The wage as passed in, before the clamp. */
  rawBase: number;
  employee: number;
  employer: number;
  branches: InsuranceBranchAmount[];
  extras: InsuranceExtraAmount[];
}

export interface TaxBracketAmount {
  from: number;
  to: number | null;
  rate: number;
  taxableAmount: number;
  tax: number;
}

export interface TaxResult {
  annualGrossTaxable: number;
  annualEmployeeInsurance: number;
  annualPersonalExemption: number;
  annualTaxableIncome: number;
  annualTax: number;
  monthlyTax: number;
  brackets: TaxBracketAmount[];
}

export interface OvertimeResult {
  hourlyRate: number;
  totalHours: number;
  total: number;
  lines: PayrollLine[];
}

export interface AttendanceResult {
  dailyWage: number;
  hourlyWage: number;
  minuteWage: number;
  total: number;
  lines: PayrollLine[];
}

export interface PayrollTotals {
  /** Contract earnings plus overtime minus attendance deductions. */
  gross: number;
  /** The wage used for social insurance. */
  insurableWage: number;
  /** Monthly income tax base after the personal exemption is annualised. */
  taxableIncome: number;
  employeeInsurance: number;
  employerInsurance: number;
  incomeTax: number;
  totalEmployeeDeductions: number;
  net: number;
  /** Gross plus every employer-borne contribution. */
  employerCost: number;
}

export interface PayrollResult {
  rules: {
    id: string;
    effectiveFrom: string;
    effectiveTo: string | null;
  };
  currency: 'EGP';
  period: PayrollPeriod;
  earnings: PayrollLine[];
  deductions: PayrollLine[];
  employerContributions: PayrollLine[];
  totals: PayrollTotals;
  insurance: InsuranceResult;
  tax: TaxResult;
  attendance: AttendanceResult;
  overtime: OvertimeResult;
  warnings: string[];
}
