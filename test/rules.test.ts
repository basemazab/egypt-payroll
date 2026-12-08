import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { builtInRules, getRules, validateRules } from '../src/rules/index.ts';
import { egypt2026 } from '../src/rules/egypt-2026.ts';

test('the shipped rule sets are internally consistent', () => {
  for (const rules of builtInRules) {
    assert.deepEqual(validateRules(rules), [], `problems in ${rules.id}`);
  }
});

test('getRules maps a year to its rule set', () => {
  assert.equal(getRules(2025).id, 'eg-2025');
  assert.equal(getRules(2026).id, 'eg-2026');
  assert.throws(() => getRules(2030), /No built-in payroll rules for 2030/);
});

test('validateRules catches branch rates that do not add up', () => {
  const broken = {
    ...egypt2026,
    socialInsurance: {
      ...egypt2026.socialInsurance,
      branches: egypt2026.socialInsurance.branches.slice(0, 1),
    },
  };
  const problems = validateRules(broken);
  assert.ok(problems.some((problem) => problem.includes('employee')));
  assert.ok(problems.some((problem) => problem.includes('employer')));
});

test('validateRules catches unordered brackets', () => {
  const broken = {
    ...egypt2026,
    incomeTax: {
      ...egypt2026.incomeTax,
      brackets: [
        { upTo: 70000, rate: 0.15 },
        { upTo: 40000, rate: 0 },
        { upTo: null, rate: 0.2 },
      ],
    },
  };
  assert.ok(validateRules(broken).some((problem) => problem.includes('does not move upward')));
});

test('every rate in a rule set carries a source id that exists', () => {
  const ids = new Set(egypt2026.sources.map((source) => source.id));
  for (const extra of egypt2026.socialInsurance.extras) {
    assert.ok(ids.has(extra.sourceId), `missing source for ${extra.key}`);
  }
  for (const id of ['law-148-2019', 'nosi-caps-2026', 'income-tax-art-8', 'income-tax-art-13', 'labor-law-121']) {
    assert.ok(ids.has(id), `missing source ${id}`);
  }
  for (const source of egypt2026.sources) {
    assert.match(source.url, /^https?:\/\//, `source ${source.id} needs a URL`);
  }
});

test('every source id in every rule set is named in docs/sources.md', () => {
  const doc = readFileSync(new URL('../docs/sources.md', import.meta.url), 'utf8');
  for (const rules of builtInRules) {
    for (const source of rules.sources) {
      assert.ok(
        doc.includes(source.id),
        `${rules.id}: source ${source.id} is not named in docs/sources.md`,
      );
    }
  }
});
