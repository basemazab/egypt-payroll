import { round2 } from '../money.ts';
import type { OvertimeInput, OvertimeResult, PayrollLine } from '../types.ts';
import type { PayrollRules } from '../rules/types.ts';

export interface OvertimeCalcInput {
  basicSalary: number;
  /** Total contractual wage, used when the policy builds overtime on it. */
  totalWage?: number;
  overtime?: OvertimeInput;
  rules: PayrollRules;
}

/**
 * Overtime pay under Article 121 of Labour Law 14/2025: at least the original
 * hourly wage plus 35% for daytime hours and 70% for night hours. Work on the
 * weekly rest day earns the like of that day's wage and a replacement day off;
 * work on an official holiday earns the day's wage plus double it.
 */
export function calculateOvertime(input: OvertimeCalcInput): OvertimeResult {
  const { rules } = input;
  const overtime = input.overtime ?? {};
  const policy = rules.policy;

  const wageBase = policy.overtimeWageBase === 'total' ? input.totalWage ?? input.basicSalary : input.basicSalary;
  const hourlyRate = round2(wageBase / policy.dailyWageDivisor / policy.hoursPerDay);

  const lines: PayrollLine[] = [];
  const add = (code: string, hours: number | undefined, multiplier: number, label: PayrollLine['label']): void => {
    if (!hours || hours <= 0) return;
    lines.push({
      code,
      label,
      amount: round2(hours * hourlyRate * multiplier),
      basis: `labor.overtime.${code.toLowerCase()}Multiplier`,
    });
  };

  add('OT_DAY', overtime.dayHours, rules.labor.overtime.dayMultiplier, {
    en: 'Overtime, daytime',
    ar: 'عمل إضافي نهاري',
  });
  add('OT_NIGHT', overtime.nightHours, rules.labor.overtime.nightMultiplier, {
    en: 'Overtime, night',
    ar: 'عمل إضافي ليلي',
  });
  add('OT_REST_DAY', overtime.restDayHours, rules.labor.overtime.restDayMultiplier, {
    en: 'Work on the weekly rest day',
    ar: 'عمل يوم الراحة',
  });
  add('OT_HOLIDAY', overtime.holidayHours, rules.labor.overtime.holidayMultiplier, {
    en: 'Work on an official holiday',
    ar: 'عمل في عطلة رسمية',
  });

  const totalHours =
    (overtime.dayHours ?? 0) +
    (overtime.nightHours ?? 0) +
    (overtime.restDayHours ?? 0) +
    (overtime.holidayHours ?? 0);

  return {
    hourlyRate,
    totalHours,
    total: round2(lines.reduce((sum, line) => sum + line.amount, 0)),
    lines,
  };
}
