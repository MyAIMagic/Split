# The Settle-up Plan is greedy, not the shortest

The **Settle-up Plan** is worked out by repeatedly having the **Member** who
owes the most pay the **Member** who is owed the most the smaller of the two
**Amounts**, until every **Member** is **Settled**. Ties on either side go to
the **Member** added to the **Group** first, so the same **Balances** always
give the same plan. Each **Settlement** leaves at least one more **Member**
**Settled**, so the plan has at most **Members** − 1 **Settlements**: short,
but not always the shortest.

## Considered Options

- The shortest plan: finding it is NP-hard (it means splitting the
  **Members** into as many groups that add up to zero as possible), and for a
  small **Group** it rarely saves more than one **Settlement**.
- Pair **Members** in **Member** order, ignoring size: also at most
  **Members** − 1 **Settlements**, but it splits large debts into more small
  **Settlements** than it needs to.
