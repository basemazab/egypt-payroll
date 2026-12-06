export { calculatePayroll } from './engine/payroll.ts';
export { calculateSocialInsurance } from './engine/insurance.ts';
export { calculateSalaryTax } from './engine/tax.ts';
export { calculateOvertime } from './engine/overtime.ts';
export { calculateAttendanceDeductions } from './engine/attendance.ts';
export { calculateEndOfServiceGratuity } from './engine/gratuity.ts';
export { getRules, validateRules, builtInRules, egypt2025, egypt2026 } from './rules/index.ts';
export { round2, roundDownTo, clamp, sum } from './money.ts';

export type { InsuranceOptions } from './engine/insurance.ts';
export type { SalaryTaxInput } from './engine/tax.ts';
export type { OvertimeCalcInput } from './engine/overtime.ts';
export type { AttendanceCalcInput } from './engine/attendance.ts';
export type {
  GratuityInput,
  GratuityReason,
  GratuityResult,
  GratuityTier,
} from './engine/gratuity.ts';
export type {
  AdvanceInput,
  AttendanceInput,
  AttendanceResult,
  BilingualLabel,
  EarningInput,
  EmployeeInput,
  InsuranceBranchAmount,
  InsuranceExtraAmount,
  InsuranceResult,
  OvertimeInput,
  OvertimeResult,
  PayrollInput,
  PayrollLine,
  PayrollPeriod,
  PayrollResult,
  PayrollTotals,
  TaxBracketAmount,
  TaxResult,
  WageBase,
} from './types.ts';
export type {
  ContributionBranch,
  ExtraContribution,
  IncomeTaxRules,
  LaborRules,
  OvertimeRules,
  PayrollRules,
  PolicyRules,
  RuleSource,
  SocialInsuranceRules,
  TaxBracket,
} from './rules/types.ts';
