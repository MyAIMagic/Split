# Merge policy

Which changes always need a careful human review, and when a pull request may
merge without one.

## One-way doors

A one-way door is a change that is hard to undo once it ships. A pull request
that touches any of these always needs a careful human review, however small
it is:

- **How money is stored or rounded.** The type that holds an amount, the unit,
  and every rounding or splitting rule. A wrong rule leaves wrong balances in
  every group that used it.
- **Currency support.** Adding, removing or converting currencies.
- **The format of data saved in the browser.** Anything written to
  `localStorage`, `IndexedDB` or another browser store: its keys, its shape
  and its version. People's saved groups must still load after the change.
- **Anything in `.github/`, `.claude/` or `.agents/`.** These change how the
  factory itself works: CI, agent workflows, skills and agent settings.

## Auto-merge

A pull request may merge without a human review only if **all** of these are
true:

1. It is easy to undo: reverting the commit restores the old behaviour.
2. Its blast radius is small: one module or one screen.
3. It changes no saved data: no change to the format of data saved in the
   browser.
4. `npm run check` and the automated review are both green.

If any one is false, or you are not sure, a human reviews it.
