# A new Split Method keeps the saved version

Adding a **Split Method** to the saved format, such as **Exact**
(`{ kind: "exact", shares: [{ memberId, amount }] }`, each **Share** in paise
as [ADR 0003](./0003-save-the-split-method-not-the-shares.md) says), keeps
the saved version as it is. Every **Expense** saved before still has the same
shape and loads unchanged, so there is nothing to upgrade. A version of Split
that does not know the new **Split Method** refuses the data as unreadable
and never saves over it ([ADR 0005](./0005-version-the-saved-data-from-day-one.md)),
so going back loses nothing.

## Considered Options

- Raise the version with an empty upgrade step: an older Split would then say
  the data is from a newer version instead of unreadable, a clearer message,
  but every added **Split Method** would cost a version and a step that does
  nothing.
