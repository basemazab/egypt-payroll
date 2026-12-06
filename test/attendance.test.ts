import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAttendanceDeductions } from '../src/engine/attendance.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';

test('an absent day costs one daily wage', () => {
  const result = calculateAttendanceDeductions({
    basicSalary: 12000,
    attendance: { absentDays: 1 },
    rules: egypt2026,
  });
  assert.equal(result.dailyWage, 400);
  assert.equal(result.hourlyWage, 50);
  assert.equal(result.total, 400);
});

test('lateness is charged per minute of the hourly wage', () => {
  const result = calculateAttendanceDeductions({
    basicSalary: 12000,
    attendance: { lateMinutes: 45 },
    rules: egypt2026,
  });
  assert.equal(result.total, 37.5);
});

test('the grace period removes the first minutes', () => {
  const result = calculateAttendanceDeductions({
    basicSalary: 12000,
    attendance: { lateMinutes: 45, graceMinutes: 15 },
    rules: egypt2026,
  });
  assert.equal(result.total, 25);
});

test('unpaid leave and a doubled absence multiplier add up', () => {
  const result = calculateAttendanceDeductions({
    basicSalary: 12000,
    attendance: { absentDays: 1, unpaidLeaveDays: 2, absenceMultiplier: 2 },
    rules: egypt2026,
  });
  assert.equal(result.total, 1600);
});
