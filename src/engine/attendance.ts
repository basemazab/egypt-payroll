import { round2 } from '../money.ts';
import type { AttendanceInput, AttendanceResult, PayrollLine } from '../types.ts';
import type { PayrollRules } from '../rules/types.ts';

export interface AttendanceCalcInput {
  basicSalary: number;
  attendance: AttendanceInput;
  rules: PayrollRules;
}

/**
 * Absence, unpaid leave and lateness deductions.
 *
 * Egyptian labour law does not fix these rates: the daily and hourly rate and
 * the size of the deduction are company policy, so they live in
 * `rules.policy` and can be replaced without touching this code.
 */
export function calculateAttendanceDeductions(input: AttendanceCalcInput): AttendanceResult {
  const { basicSalary, attendance, rules } = input;
  const policy = rules.policy;

  const dailyWage = round2(basicSalary / policy.dailyWageDivisor);
  const hourlyWage = round2(dailyWage / policy.hoursPerDay);
  const minuteWage = dailyWage / policy.hoursPerDay / 60;

  const lines: PayrollLine[] = [];

  const absentDays = attendance.absentDays ?? 0;
  const absenceMultiplier = attendance.absenceMultiplier ?? policy.absenceDeductionMultiplier;
  if (absentDays > 0) {
    lines.push({
      code: 'ABSENCE',
      label: { en: 'Absence deduction', ar: 'خصم الغياب' },
      amount: round2(absentDays * dailyWage * absenceMultiplier),
      basis: 'policy.absenceDeductionMultiplier',
    });
  }

  const unpaidLeaveDays = attendance.unpaidLeaveDays ?? 0;
  if (unpaidLeaveDays > 0) {
    lines.push({
      code: 'UNPAID_LEAVE',
      label: { en: 'Unpaid leave', ar: 'إجازة بدون أجر' },
      amount: round2(unpaidLeaveDays * dailyWage),
      basis: 'policy.dailyWageDivisor',
    });
  }

  const graceMinutes = attendance.graceMinutes ?? policy.graceMinutes;
  const lateMinutes = Math.max(0, (attendance.lateMinutes ?? 0) - graceMinutes);
  const earlyMinutes = Math.max(0, attendance.earlyLeaveMinutes ?? 0);
  const lateMultiplier = attendance.lateMultiplier ?? policy.lateDeductionMultiplier;
  const lateTotal = lateMinutes + earlyMinutes;
  if (lateTotal > 0) {
    lines.push({
      code: 'LATENESS',
      label: { en: 'Lateness and early leave', ar: 'خصم التأخير والانصراف المبكر' },
      amount: round2(lateTotal * minuteWage * lateMultiplier),
      basis: 'policy.lateDeductionMultiplier',
    });
  }

  const total = round2(lines.reduce((sum, line) => sum + line.amount, 0));
  return { dailyWage, hourlyWage, minuteWage: round2(minuteWage), total, lines };
}
