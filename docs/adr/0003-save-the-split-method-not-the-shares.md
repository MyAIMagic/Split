# Save the Split Method, not the Shares

A saved **Expense** keeps its **Split Method** and what was entered for it
(for **Percentage**: each **Member**'s percentage), never the **Shares**. One
function works out the **Shares** from them, following
[ADR 0002](./0002-leftover-paise-go-by-largest-remainder.md). Editing an
**Expense** then shows what was entered, and a **Share** can never disagree
with its **Split Method**. A **Percentage** is saved as a whole number of
hundredths of a percent (33.33% is `3333`), for the same reason paise are
([ADR 0001](./0001-store-money-as-integer-paise.md)); the percentages of an
**Expense** total exactly `10000`. This is the format of data saved in the browser, so
changing it later means migrating every saved **Group**.

## Considered Options

- Save only the **Shares**: loses the **Split Method**, so editing a
  **Percentage** **Expense** shows paise, not percentages, and old **Shares**
  keep any rounding bug forever.
- Save both: two copies that must always agree.
