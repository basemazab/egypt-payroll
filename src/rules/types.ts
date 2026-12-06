import type { BilingualLabel, WageBase } from '../types.ts';

/** A published source behind a number in a rule set. */
export interface RuleSource {
  id: string;
  title: string;
  titleAr?: string;
  publisher: string;
  /** Article or table the number comes from. */
  reference: string;
  url: string;
  /** What the number is and how it was read. */
  note?: string;
}

/** One branch of the social insurance contribution. */
export interface ContributionBranch {
  key: string;
  label: BilingualLabel;
  /** Share of the insurable wage paid by the employee. */
  employee: number;
  /** Share of the insurable wage paid by the employer. */
  employer: number;
}

/**
 * A levy collected alongside the contributions but not part of the
 * 11% / 18.75% split. Disabled unless the caller turns it on.
 */
export interface ExtraContribution {
  key: string;
  label: BilingualLabel;
  payer: 'employee' | 'employer';
  rate: number;
  base: 'insurable' | 'gross';
  enabledByDefault: boolean;
  sourceId: string;
}

export interface SocialInsuranceRules {
  employeeRate: number;
  employerRate: number;
  minInsurableWage: number;
  maxInsurableWage: number;
  branches: ContributionBranch[];
  extras: ExtraContribution[];
}

export interface TaxBracket {
  /** Upper bound of the bracket, or null for the top bracket. */
  upTo: number | null;
  rate: number;
}

export interface IncomeTaxRules {
  /** Annual personal exemption (المادة 13). */
  personalExemption: number;
  /** Progressive brackets on annual net income (المادة 8). */
  brackets: TaxBracket[];
  /** Annual net income is rounded down to this step before the tax is applied. */
  annualNetRoundingTo: number;
}

export interface OvertimeRules {
  /** Multiplier on the normal hourly wage for daytime overtime. */
  dayMultiplier: number;
  /** Multiplier for night overtime. */
  nightMultiplier: number;
  /** Multiplier for hours worked on the weekly rest day. */
  restDayMultiplier: number;
  /** Multiplier for hours worked on an official holiday. */
  holidayMultiplier: number;
  /** Night window start, 24h clock. */
  nightStartHour: number;
  /** Night window end, 24h clock. */
  nightEndHour: number;
}

export interface LaborRules {
  standardDailyHours: number;
  standardMonthlyDays: number;
  overtime: OvertimeRules;
}

/**
 * Company policy, not law: how the employer converts a monthly salary into a
 * daily and hourly rate, and how hard it deducts for absence and lateness.
 * The defaults are the common Egyptian payroll conventions.
 */
export interface PolicyRules {
  /** Monthly salary / this = daily wage. */
  dailyWageDivisor: number;
  /** Hours in a standard working day. */
  hoursPerDay: number;
  /** Which wage the overtime hourly rate is built from. */
  overtimeWageBase: WageBase;
  absenceDeductionMultiplier: number;
  lateDeductionMultiplier: number;
  graceMinutes: number;
  /** Whether overtime pay joins the social insurance wage. Default false. */
  insurableWageIncludesOvertime: boolean;
}

export interface PayrollRules {
  /** Stable id, e.g. "eg-2026". */
  id: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  currency: 'EGP';
  socialInsurance: SocialInsuranceRules;
  incomeTax: IncomeTaxRules;
  labor: LaborRules;
  policy: PolicyRules;
  sources: RuleSource[];
}
