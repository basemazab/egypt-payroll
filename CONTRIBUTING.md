# Contributing

Thanks for helping. The most useful contribution is a correction to a rate, a
bracket or a reading of the law.

## Reporting a wrong number

Open an issue with:

1. The rule and the value the package uses now.
2. The value you believe is correct.
3. The published source: the article number, the Official Gazette issue, or the
   authority's notice, plus a link.

Without a source the change cannot go in. That rule protects everyone who runs
real payroll with this package.

## Pull requests

- `npm install && npm test` must pass.
- New behaviour needs a test with the expected numbers written out.
- Keep the rule sets in `src/rules/` and the arithmetic in `src/engine/`.
  Changing a rate should never require touching the engine.
- Every rate keeps a `sourceId` that exists in the rule set's `sources` array.
- Match the existing style: no runtime dependencies, no framework, comments
  that explain the legal reading rather than the syntax.

## Adding a year

See [docs/adding-a-year.md](./docs/adding-a-year.md).

## Scope

This package calculates payroll. It does not file anything, does not store
employee data, and does not talk to any authority. Keep it that way: an offline,
deterministic calculation that a payroll clerk can check by hand.
