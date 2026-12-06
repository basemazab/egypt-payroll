import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOvertime } from '../src/engine/overtime.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';

test('hourly rate comes from the basic salary, 30 days, 8 hours', () => {
  const result = calculateOvertime({ basicSalary: 12000, rules: egypt2026 });
  assert.equal(result.hourlyRate, 50);
  assert.equal(result.total, 0);
});

test('day and night overtime pay +35% and +70%', () => {
  const result = calculateOvertime({
    basicSalary: 12000,
    overtime: { dayHours: 6, nightHours: 4 },
    rules: egypt2026,
  });
  assert.equal(result.lines[0]?.amount, 405);
  assert.equal(result.lines[1]?.amount, 340);
  assert.equal(result.total, 745);
  assert.equal(result.totalHours, 10);
});

test('rest day work pays the day, holiday work pays double', () => {
  const result = calculateOvertime({
    basicSalary: 12000,
    overtime: { restDayHours: 8, holidayHours: 8 },
    rules: egypt2026,
  });
  assert.equal(result.lines[0]?.amount, 400);
  assert.equal(result.lines[1]?.amount, 800);
  assert.equal(result.total, 1200);
});

test('the overtime wage base can be switched to the total wage', () => {
  const rules = { ...egypt2026, policy: { ...egypt2026.policy, overtimeWageBase: 'total' as const } };
  const result = calculateOvertime({ basicSalary: 12000, totalWage: 14000, overtime: { dayHours: 1 }, rules });
  assert.equal(result.hourlyRate, 58.33);
  assert.equal(result.total, 78.75);
});
