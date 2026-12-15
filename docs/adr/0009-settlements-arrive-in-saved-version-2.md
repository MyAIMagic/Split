# Settlements arrive in saved version 2

A **Group** saved by Split now has a list of **Settlements** beside its
**Expenses**, and Split saves `{ version: 2, groups: [...] }`. Version 1 was
already saved in browsers before **Settlements** existed, so loading it runs
the first upgrade step (ADR 0005): every version 1 **Group** gets an empty
list of **Settlements**, and its **Expenses**, **Equal** or **Exact**, are
kept as saved: a new **Split Method** never raised the version
([ADR 0008](./0008-a-new-split-method-keeps-the-saved-version.md)). A version
2 **Group** with no `settlements` list is refused as unreadable, like any
other missing field.

## Considered Options

- Keep version 1 and read a missing `settlements` as empty: no upgrade step,
  but version 1 would then have two shapes, and an older Split given data with
  **Settlements** would load it and drop them on its next save instead of
  refusing it as newer.
