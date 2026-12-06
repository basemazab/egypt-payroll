# egypt-payroll

[![CI](https://github.com/basemazab/egypt-payroll/actions/workflows/ci.yml/badge.svg)](https://github.com/basemazab/egypt-payroll/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Egyptian payroll, calculated line by line, in TypeScript. One function takes an
employee and a month and returns every row of the payslip: basic salary,
allowances, social insurance for both sides, salary income tax, overtime,
absence and lateness deductions, advances, and the employer's total cost.

Every rate, ceiling, bracket and exemption is a dated rule with a published
source, not a number buried in the code. Nothing is copied from a commercial
payroll product: the rules come from the Egyptian social insurance law, the
income tax law and the labour law, and each one is listed in
[docs/sources.md](./docs/sources.md).

- Zero runtime dependencies.
- Strict TypeScript, ESM, types shipped.
- Money rounded to piasters, with the statutory rounding of annual net income
  down to the nearest 10 EGP.
- Arabic and English labels on every line, so the output can go straight onto
  an Arabic payslip.

> Not legal or tax advice. The rule sets are built from published sources and
> tested, but payroll rules change every year and your company policy may be
> stricter than the law. Check [docs/sources.md](./docs/sources.md) and confirm
> with your accountant before you run real payroll.

## Install

```bash
npm install egypt-payroll
```

Requires Node 20 or newer. The package is ESM only.

## Quick start

```ts
import { calculatePayroll } from 'egypt-payroll';

const result = calculatePayroll({
  period: { year: 2026, month: 1 },
  employee: {
    basicSalary: 12000,
    allowances: [
      { name: 'housing', nameAr: 'بدل سكن', amount: 2000 },
      { name: 'transport', nameAr: 'بدل انتقال', amount: 600 },
    ],
  },
  attendance: { absentDays: 1, lateMinutes: 45, graceMinutes: 15 },
  overtime: { dayHours: 6, nightHours: 4 },
  advances: [{ description: 'advance', amount: 1000 }],
});

result.totals.net; // 10,735.00
result.totals.employerCost; // 17,657.50
```

That input produces exactly this, and CI runs it on every push:

```
Earnings
  Basic salary................................    12,000.00
  housing.....................................     2,000.00
  transport...................................       600.00
  Overtime, daytime...........................       405.00
  Overtime, night.............................       340.00
  Gross.......................................    14,920.00

Deductions
  Absence deduction...........................       400.00
  Lateness and early leave....................        25.00
  Social insurance, employee share............     1,606.00
  Salary income tax...........................     1,154.00
  Advance: advance............................     1,000.00
  Total deductions............................     4,185.00

NET PAY.......................................    10,735.00

Employer side
  Social insurance, employer share............     2,737.50
  Total employer cost.........................    17,657.50
```

Try it without installing anything:

```bash
node src/cli.ts --example
node src/cli.ts examples/monthly-payroll.json
```

## What it calculates

| Part | Rule | Where it comes from |
| --- | --- | --- |
| Social insurance, employee and employer | 11% and 18.75% of the insurable wage, clamped to the year's floor and ceiling | Social Insurance Law 148/2019, Art. 19; annual NOSI notice |
| Salary income tax | Annualise, deduct the employee insurance share and the personal exemption, apply the seven brackets, divide by twelve | Income Tax Law 91/2005, Arts. 8 and 13, as replaced by Law 7/2024 |
| Overtime | +35% by day, +70% at night, rest-day work and official holidays at their own rates | Labour Law 14/2025, Art. 121 |
| Absence, unpaid leave, lateness | Daily and per-minute wage from company policy | Company policy (not set by law) |
| Advances | Deducted from net pay | Your input |
| End-of-service gratuity | One month per year, or the tiered rates for economic termination and service past 60 | Labour Law 14/2025, Arts. 154, 241, 172 |

## The 2026 rule set

| Item | Value |
| --- | --- |
| Insurable wage floor | 2,700 EGP / month |
| Insurable wage ceiling | 16,700 EGP / month |
| Employee contribution | 11% |
| Employer contribution | 18.75% |
| Annual personal exemption | 20,000 EGP |
| Brackets (annual net income) | 0% to 40,000 · 10% to 55,000 · 15% to 70,000 · 20% to 200,000 · 22.5% to 400,000 · 25% to 1,200,000 · 27.5% above |
| Overtime | day ×1.35 · night ×1.70 · rest day ×1.00 plus a replacement day · holiday ×2.00 |

The 2025 rule set is included too, with the 2,300 / 14,500 limits.

## API

### `calculatePayroll(input): PayrollResult`

| Input | Meaning |
| --- | --- |
| `period` | `{ year, month }`. Picks the rule set. |
| `employee.basicSalary` | Contractual basic monthly salary. |
| `employee.allowances[]` | `{ name, nameAr?, amount, insurable?, taxable? }`, both flags default `true`. |
| `employee.extraEarnings[]` | Bonus, commission and similar. |
| `attendance` | `absentDays`, `unpaidLeaveDays`, `lateMinutes`, `earlyLeaveMinutes`, `graceMinutes`, and the two deduction multipliers. |
| `overtime` | `dayHours`, `nightHours`, `restDayHours`, `holidayHours`. |
| `advances[]` | Post-tax deductions. |
| `rules` | Optional rule set override. |

The result carries `earnings`, `deductions` and `employerContributions` as
labelled lines, the `totals` block, the full `insurance`, `tax`, `attendance`
and `overtime` breakdowns, and `warnings` for anything you should look at (a
wage above the insurance ceiling, deductions larger than earnings, a rule set
whose branch rates do not add up).

### Smaller pieces

```ts
import {
  calculateSocialInsurance,
  calculateSalaryTax,
  calculateOvertime,
  calculateAttendanceDeductions,
  calculateEndOfServiceGratuity,
} from 'egypt-payroll';

calculateEndOfServiceGratuity({
  reason: 'fixed-term-employer-termination', // or 'economic-termination', 'after-retirement-age'
  yearsOfService: 8,
  lastMonthlyWage: 15000,
}).amount; // 120,000
```

### Rule sets

```ts
import { egypt2026, getRules, validateRules } from 'egypt-payroll';

getRules(2026).id; // 'eg-2026'
validateRules(egypt2026); // [] when the branches add up and the brackets are ordered
```

`getRules` throws for a year with no built-in rule set instead of quietly using
last year's numbers. Pass your own `rules` object to cover a new year; see
[docs/adding-a-year.md](./docs/adding-a-year.md).

### Company policy

Absence and lateness rules are the employer's, not the law's. The defaults live
in `rules.policy` and you can replace any of them without forking the package:

```ts
const rules = {
  ...egypt2026,
  policy: {
    ...egypt2026.policy,
    dailyWageDivisor: 26, // pay on working days instead of a 30-day month
    absenceDeductionMultiplier: 2,
    graceMinutes: 15,
  },
};
```

## How the tax is built

1. Gross taxable income = contractual earnings + overtime − absence and lateness.
2. Subtract non-taxable allowances and the employee's social insurance share.
3. Annualise, subtract the 20,000 EGP personal exemption, round the annual net
   income down to the nearest 10 EGP.
4. Apply the brackets, then divide by twelve for the month.

The result object keeps every intermediate number (`annualGrossTaxable`,
`annualEmployeeInsurance`, `annualTaxableIncome`, the per-bracket breakdown), so
a payroll clerk can show their working.

## Development

```bash
npm install
npm test          # node:test, no test framework needed
npm run typecheck
npm run build
node dist/cli.js --example
```

## Contributing

Rule corrections are the most valuable contribution. If a rate or bracket is
out of date, open an issue with the article or the official notice that shows
the new number. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

MIT © Basem Azab. See [LICENSE](./LICENSE).

اقرأ النسخة العربية: [README.ar.md](./README.ar.md).
