# Where every number comes from

Checked on 6 December 2026. Each rule set carries its own `sources` array with
these ids, so `validateRules` and the tests can check that a number never
travels without its source. The id index below was added on 8 December 2026, so
a reader can go from a number in the code to the paragraph that backs it here.

## Rule sets at a glance

| Rule set | File | Applies to | Insurable wage limits | Income tax |
| --- | --- | --- | --- | --- |
| `eg-2025` | `src/rules/egypt-2025.ts` | 1 Jan 2025 - 31 Dec 2025 | 2,300 / 14,500 EGP | brackets and 20,000 EGP exemption as replaced by Law 7/2024 |
| `eg-2026` | `src/rules/egypt-2026.ts` | 1 Jan 2026 - 31 Dec 2026 | 2,700 / 16,700 EGP | same |

`getRules(year)` throws for a year no rule set covers rather than carrying the
newest numbers forward, and `docs/adding-a-year.md` is the checklist for adding
one.

## Source ids

Every entry in a rule set's `sources` array carries an `id`. `test/rules.test.ts`
fails if an id has no URL or is not named in this file.

| id | What it pins | Publisher and reference |
| --- | --- | --- |
| `law-148-2019` | Old-age branch 12% employer / 9% insured, one point every seven years, capped at 26% for the branch | Social Insurance and Pensions Law 148/2019, Art. 19 |
| `nosi-caps-2026` | Insurable wage 2,700 / 16,700 EGP from 1 January 2026 | NOSI news release, 30 November 2025 |
| `nosi-caps-2025` | Insurable wage 2,300 / 14,500 EGP for 2025 | NOSI / State Information Service, January 2025 |
| `deloitte-si-rates` | Employee 11%, employer 18.75% (21% for managers in the commercial register) | Deloitte Middle East, contribution rate table |
| `income-tax-art-8` | The seven brackets, and annual net income rounded down to the nearest 10 EGP | Income Tax Law 91/2005, Art. 8 as replaced by Law 7/2024 |
| `income-tax-art-13` | 20,000 EGP annual personal exemption | Art. 13(1) of the same law |
| `eta-salary-faq` | How salary tax is computed: annualise, deduct the exemption and the employee's insurance share, then apply the brackets | Egyptian Tax Authority FAQ |
| `labor-law-117` | 8 hours a day, 48 hours a week | Labour Law 14/2025, Art. 117 |
| `labor-law-121` | Overtime +35% by day and +70% at night, rest-day work, 12-hour presence ceiling | Art. 121 |
| `labor-law-154` | One month of wage per year for a fixed-term contract ended by the employer | Art. 154 |
| `labor-law-172` | Half a month per year for the first five years, a full month after, beyond age 60 | Art. 172 |
| `law-156-2002` | Emergency Benefits Fund, 1% of the insurable wage on the employer (off by default) | Law 156/2002, cited from a payroll reference |
| `martyrs-fund` | 0.05% of gross salary deducted from the employee (off by default) | Payroll reference, secondary |

## Social insurance

| Number | Value (2026) | Source |
| --- | --- | --- |
| Employee share | 11% of the insurable wage | Social Insurance and Pensions Law 148/2019; Deloitte Middle East rate table |
| Employer share | 18.75% of the insurable wage | Same |
| Old-age branch | 9% employee / 12% employer | Law 148/2019, Art. 19 |
| Reward branch | 1% / 1% | Law 148/2019 |
| Sickness | 1% / 3.25% | Law 148/2019 |
| Work injuries | 0% / 1.5% | Law 148/2019 |
| Unemployment | 0% / 1% | Law 148/2019 |
| Insurable wage floor | 2,700 EGP / month (2026) | NOSI notice, 30 November 2025 |
| Insurable wage ceiling | 16,700 EGP / month (2026) | Same |
| 2025 floor and ceiling | 2,300 / 14,500 EGP | NOSI / State Information Service, January 2025 |

- NOSI notice for 2026: <https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx>
  ("the minimum rises from 2,300 to 2,700 EGP and the maximum from 14,500 to
  16,700 EGP").
- Article 19 text (old-age branch 12% / 9%, one point every seven years, capped
  at 26% for the branch): <https://fahmqanon.com/laws/148-2019/19>
- Rate table including the 11% / 18.75% split:
  <https://www.deloitte.com/middle-east/en/services/tax/perspectives/adjustment-to-social-security-contribution-caps.html>

The branch rates are added to 11% / 18.75% by `validateRules`, so a typo in any
branch fails the test suite.

## Income tax

| Number | Value | Source |
| --- | --- | --- |
| Personal exemption | 20,000 EGP / year | Income Tax Law 91/2005, Art. 13(1) as replaced by Law 7/2024 |
| 0% | up to 40,000 | Art. 8 as replaced by Law 7/2024 |
| 10% | 40,000 - 55,000 | Same |
| 15% | 55,000 - 70,000 | Same |
| 20% | 70,000 - 200,000 | Same |
| 22.5% | 200,000 - 400,000 | Same |
| 25% | 400,000 - 1,200,000 | Same |
| 27.5% | above 1,200,000 | Same |
| Rounding | annual net income rounded down to the nearest 10 EGP | Art. 8 |

- Law 7 of 2024 in the Official Gazette (Tax Authority copy):
  <https://www.eta.gov.eg/sites/default/files/2024-03/law_no.7-2024.pdf>
- Article 8 with the bracket table and the rounding sentence:
  <https://fahmqanon.com/laws/91-2005/8>
- Article 13(1), the 20,000 EGP exemption: <https://fahmqanon.com/laws/91-2005/13>
- Tax Authority FAQ on how salary tax is calculated (annualise, deduct the
  personal exemption and the employee's insurance share): <https://eta.gov.eg/ar/node/1382>

Law 151 of 2026 amended the income tax law again; it does not touch Articles 8
or 13, so the brackets above still stand for 2026. Re-read it before building
the 2027 rule set.

## Labour law

Labour Law 14 of 2025 replaced Law 12 of 2003 and applies from 1 September
2025. Published in the Official Gazette on 3 May 2025.

| Rule | Value | Article |
| --- | --- | --- |
| Working hours | 8 a day, 48 a week | 117 |
| Overtime | at least +35% by day, +70% at night, on the original hourly wage | 121 |
| Rest-day work | the like of that day's wage plus a replacement day off within the following week | 121 |
| Total presence | 12 hours a day including overtime | 121 |
| Fixed-term contract ended by the employer | one month of wage per year of service | 154 |
| Economic termination | one month per year for the first five years, one and a half months for each later year | 241 |
| Service beyond age 60 | half a month per year for the first five years, one month for each later year, where no social insurance rights cover the period | 172 |

- Article 121: <https://fahmqanon.com/laws/14-2025/121>
- Article 154: <https://fahmqanon.com/laws/14-2025/154> and the reading of its
  fourth paragraph in
  <https://kpme.law/insights/end-of-service-gratuity-fixed-term-new-labour-law/>
- Article 241: <https://fahmqanon.com/laws/14-2025/241>
- Article 172: <https://fahmqanon.com/laws/14-2025/172>
- Full text in the Official Gazette:
  <https://eta.gov.eg/sites/default/files/2026-03/law.no_.14.of_.2025.pdf>

## What is still open

These are the numbers you should double-check against your own situation. They
are either not fixed by law or come from a secondary source, and the package
says so where it uses them.

1. **Night window.** Article 121 talks about night hours without giving a clock
   window. The rule set uses 7 pm to 7 am, which is the payroll convention. If
   your company defines night differently, change
   `labor.overtime.nightStartHour` and `nightEndHour`.
2. **Emergency benefits fund (1%, employer)** and **martyrs fund (0.05%,
   employee)** are real levies but they sit outside the 11% / 18.75% split. They
   are off by default and their sources are secondary. Confirm with your NOSI
   office before switching them on with `includeExtras`.
3. **Absence and lateness.** No article fixes the daily rate or the size of the
   deduction. The defaults (basic ÷ 30, ×1, no grace) are the common convention,
   and `rules.policy` changes them.
4. **Overtime wage base.** The rules use the basic salary by default. The law
   speaks of the "original hourly wage", and a stricter reading can include
   regular allowances; switch `policy.overtimeWageBase` to `'total'` if that is
   how your contracts are written.
5. **Article 154 scope.** Whether the gratuity covers only early termination or
   also non-renewal is still debated (see the Khodeir note). The package applies
   it to a fixed-term contract ended by the employer.
6. **The 2027 step-up.** Article 19 raises the old-age contribution one point
   every seven years from 1 January 2020, split equally and capped at 26% for the
   branch. That points at a 2027 increase, but the annual NOSI notice is the
   authority. The package will refuse to calculate 2027 until a rule set with the
   announced numbers exists.
