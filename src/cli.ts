#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { calculatePayroll } from './engine/payroll.ts';
import type { PayrollInput } from './types.ts';

const format = (amount: number): string =>
  amount.toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function usage(): void {
  process.stderr.write(
    'Usage: egypt-payroll <input.json>\n' +
      '       egypt-payroll --example\n\n' +
      'The JSON file holds the PayrollInput object, e.g. examples/monthly-payroll.json.\n',
  );
}

function exampleInput(): PayrollInput {
  return {
    period: { year: 2026, month: 1 },
    employee: {
      basicSalary: 12000,
      allowances: [{ name: 'housing', nameAr: 'بدل سكن', amount: 2000 }],
    },
    attendance: { absentDays: 1, lateMinutes: 45 },
    overtime: { dayHours: 6, nightHours: 4 },
    advances: [{ description: 'advance', amount: 1000 }],
  };
}

function main(): void {
  const arg = process.argv[2];
  if (!arg) {
    usage();
    process.exitCode = 1;
    return;
  }

  const input: PayrollInput = arg === '--example' ? exampleInput() : (JSON.parse(readFileSync(arg, 'utf8')) as PayrollInput);
  const result = calculatePayroll(input);

  const row = (label: string, amount: number): string => `${label.padEnd(46, '.')} ${format(amount).padStart(12)}`;
  const out: string[] = [];
  out.push(`Payroll ${result.period.month}/${result.period.year} - rules ${result.rules.id} (EGP)`);
  out.push('');
  out.push('Earnings');
  for (const line of result.earnings) out.push(row(`  ${line.label.en}`, line.amount));
  out.push(row('  Gross', result.totals.gross));
  out.push('');
  out.push('Deductions');
  for (const line of result.deductions) out.push(row(`  ${line.label.en}`, line.amount));
  out.push(row('  Total deductions', result.totals.totalEmployeeDeductions));
  out.push('');
  out.push(row('NET PAY', result.totals.net));
  out.push('');
  out.push('Employer side');
  for (const line of result.employerContributions) out.push(row(`  ${line.label.en}`, line.amount));
  out.push(row('  Total employer cost', result.totals.employerCost));
  out.push('');
  out.push(`Insurable wage ${format(result.totals.insurableWage)} | taxable ${format(result.totals.taxableIncome)} | annual tax ${format(result.tax.annualTax)}`);
  for (const warning of result.warnings) out.push(`! ${warning}`);
  process.stdout.write(`${out.join('\n')}\n`);
}

main();
