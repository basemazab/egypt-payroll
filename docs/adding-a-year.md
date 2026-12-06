# Adding a rule set for a new year

Egypt re-announces the social insurance limits every January, and the tax
brackets move whenever a new law amends Article 8 or 13. The package refuses to
guess: `getRules(2027)` throws until a rule set for 2027 exists.

## 1. Collect the numbers

- **Social insurance limits** for the year: the NOSI notice published in
  December or January. Both the floor and the ceiling.
- **Contribution rates**: 11% / 18.75% unless the old-age branch stepped up
  under Article 19 of Law 148/2019.
- **Tax brackets and the personal exemption**: the current Article 8 and
  Article 13 of Law 91/2005, including any amending law published in the
  Official Gazette.
- **Labour law changes**: check whether Articles 117, 121, 154, 172 or 241 were
  amended.

Write down the article and the URL for each number. If a number cannot be
traced to a published source, it does not go in.

## 2. Add the file

Copy `src/rules/egypt-2026.ts` to `src/rules/egypt-2027.ts`, change `id`,
`effectiveFrom`, `effectiveTo`, the limits and the sources. Keep the previous
year's file untouched: payslips already issued must stay reproducible.

## 3. Register it

In `src/rules/index.ts`:

```ts
import { egypt2027 } from './egypt-2027.ts';

export { egypt2025, egypt2026, egypt2027 };
export const builtInRules = [egypt2027, egypt2026, egypt2025];
```

Newest first: `getRules` picks the first set whose date range covers the year.

## 4. Test it

- `validateRules(egypt2027)` must return `[]` (the branches have to add up to
  the headline rates).
- Add the year's own cases to `test/`: one wage under the floor, one above the
  ceiling, one inside, and the bracket boundaries at their new values.
- Add the year to the `getRules` test.

## 5. Update the docs

- `docs/sources.md`: the new rows with their sources and the date checked.
- `README.md` and `README.ar.md`: the "2026 rule set" table, or add the new year
  next to it.
- `CHANGELOG.md`: a minor version for a new year, a patch for a correction.
