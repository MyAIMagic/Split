# Leftover paise go by largest remainder, ties by member order

When an **Expense** is split, each **Share** is rounded down to whole paise,
and the leftover paise are handed out one at a time to the **Shares** that
lost the most in rounding; ties go to the **Member** listed first on the
**Expense**. The **Shares** always add up exactly to the **Expense**'s
**Amount** (₹100 among three is
3334 / 3333 / 3333), and the same expense always splits the same way. Changing
the rule later would change the balances of every group already saved.

## Considered Options

- The payer absorbs the leftover: depends on who paid, and fails when the payer
  has no **Share** of the **Expense**.
- Round to whole rupees: throws away the exactness of
  [ADR 0001](./0001-store-money-as-integer-paise.md).
- Random: not repeatable, so not testable.
