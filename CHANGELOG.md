# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html): a new year's rule
set is a minor release, a corrected rate is a patch.

## [0.1.0] - 2026-12-06

### Added

- `calculatePayroll`: one month of Egyptian payroll with a labelled breakdown of
  earnings, deductions and employer contributions.
- Social insurance for both sides with the 2026 limits (2,700 / 16,700 EGP) and
  the 2025 limits (2,300 / 14,500 EGP), built from the contribution branches so
  the split is visible.
- Salary income tax per Income Tax Law 91/2005 Articles 8 and 13 as replaced by
  Law 7/2024, including the annualisation method and the rounding of annual net
  income down to the nearest 10 EGP.
- Overtime under Labour Law 14/2025 Article 121: +35% by day, +70% at night,
  rest-day and official-holiday rates.
- Absence, unpaid leave and lateness deductions driven by `rules.policy`.
- End-of-service gratuity for the three cases in Labour Law 14/2025 (Articles
  154, 241 and 172).
- Rule sets with per-number sources, `validateRules`, and `getRules` that fails
  loudly for a year with no rule set.
- CLI, English and Arabic documentation, GitHub Actions CI on Node 20, 22 and 24.
