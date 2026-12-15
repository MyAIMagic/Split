# Coding standards

## Code in a module is pure

Code in `app/modules/` does not read the clock or make IDs itself. The caller
passes them in. A function that calls `Date.now()` or `crypto.randomUUID()`
cannot be tested at a fixed moment or with a known ID. The same goes for
`new Date(…)` and `Math.random()`.

```ts
// Bad
export function addExpense(group: Group, amount: Paise): Group {
  return {
    ...group,
    expenses: [
      ...group.expenses,
      { id: crypto.randomUUID(), amount, at: Date.now() },
    ],
  };
}

// Good
export function addExpense(
  group: Group,
  amount: Paise,
  deps: { now: () => number; newId: () => string }
): Group {
  return {
    ...group,
    expenses: [...group.expenses, { id: deps.newId(), amount, at: deps.now() }],
  };
}
```

Enforced by: `npm run lint:semgrep` (rule `module-reads-clock-or-makes-ids`
in `.semgrep/pure-modules.yml`, which skips `tests/`) and the review agent.

## Use the glossary's words

Name things in code and in the UI with the words in
[GLOSSARY.md](./GLOSSARY.md). If the glossary says Expense, do not write
`cost`, `charge` or `bill`. A thing with two names is two things to the next
reader.

```ts
// Bad
type Charge = { paidBy: string; total: number };

// Good
type Expense = { payer: string; amount: Paise };
```

Enforced by: the review agent.

## Tests go through the module's index.ts

A module's tests import `app/modules/<module>/index.ts`, never a file in
`lib/`. Then a change to how the module works inside leaves its tests alone.

```ts
// Bad
import { splitEvenly } from "../lib/split-evenly";

// Good
import { splitEvenly } from "../index";
```

Enforced by: `npm run lint:boundaries` (rule `tests-through-entrypoints` in
`.dependency-cruiser.cjs`) and the review agent.
