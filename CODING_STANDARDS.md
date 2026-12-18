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

## Parse typed and saved input once, at the edge

What a person types and what comes back from the browser store are untrusted
text. Each goes through its module's parser once: `parseAmount` for a typed
Amount, `loadGroups` for saved data. After that the value has a type, and no
later code checks it again. Convert typed text with those parsers only:
`Number("")` is `0`, and `parseFloat("1,250")` is `1`.

```ts
// Bad
const amount = Math.round(Number(typed) * 100);

// Good
const parsed = parseAmount(typed);
if (!parsed.ok) return parsed;
const amount = parsed.amount;
```

Enforced by: the review agent.

## Arrange tests through the module under test

Test setup builds its Groups by calling the module's own operations
(`createGroup`, `addMember`, `addExpense`), as `tests/fixtures.ts` does. When
the operation a test needs does not exist yet, add it to the module. Then a
change to how the module stores a Group leaves its tests alone. The one
exception is a `saved-data` test of an older saved version: it writes that
old shape by hand, because no operation makes it any more.

```ts
// Bad
const groups = [
  { id: "g1", name: "Goa trip", members: [], expenses: [], settlements: [] },
];

// Good
const groups = goaTrip(); // createGroup, then addMember for each Member
```

Enforced by: the review agent.

## Rendering only works out what to show

A component's render works out its output from props and state, and does
nothing else. Saving, reading the clock and making an ID happen in an event
handler, as `useSavedGroups` saves inside `changeGroups`. React may render a
component more than once for one change, and `StrictMode` renders it twice in
development, so work done while rendering is done twice.

```tsx
// Bad
function GroupScreen(props: Props) {
  props.store.setItem(SAVED_DATA_KEY, saveGroups(props.groups));
  return <h2>{props.group.name}</h2>;
}

// Good
function changeGroups(changed: Groups) {
  setGroups(changed);
  opened.save(changed);
}
```

Enforced by: the review agent.

## Key a form by the record it edits

A form that holds what was typed in `useState` keeps it when the record under
it changes. Give the component a `key` of the record's id, so opening another
Expense starts from that Expense's own values, as `GroupExpenses` does for
`ExpenseDetails`.

```tsx
return <ExpenseDetails key={openExpense.id} expense={openExpense} />;
```

Enforced by: the review agent.

## Derive, do not store

A value that can be worked out from state you already hold is worked out,
each time it is shown. Shares come from the Split Method (ADR 0003), and
Balances, the Settle-up Plan and the spending total come from the Expenses
and Settlements. A stored copy is a second thing that must agree with the
first, and one day it will not.

```tsx
// Bad
const [total, setTotal] = useState(spendingTotal(group));

// Good
const total = spendingTotal(group);
```

Enforced by: the review agent.

## A decision lives in an ADR, not a comment

A comment says what a piece of code is for. A product or design decision, and
the reason for it, goes in an ADR in `docs/adr/`, where it can be found and
superseded, and the code names the ADR (`ADR 0001`, as `amount.ts` does). A
comment holding a decision goes stale the moment someone changes the code
without reading it.

When a diff touches a comment that records a decision, write the ADR if the
decision still stands, replace the comment with a pointer to it, and name
both in the PR.

Enforced by: the review agent.
