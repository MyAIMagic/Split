# A Settlement is not an Expense

A **Settlement** is saved as its own kind of record in the **Group**, beside
the **Expenses**, and counts in **Balances**: the **Member** who paid goes up
by its **Amount**, the one who received goes down by it. The **Settle-up
Plan** is worked out from the **Balances** and never saved. An **Expense** is
shared spending; a **Settlement** is money changing hands, so it is kept out of
lists and totals of spending. This is part of the format of data saved in the
browser.

## Considered Options

- Save a **Settlement** as an **Expense** whose **Payer** is the **Member**
  who paid and whose one **Share** belongs to the **Member** who received.
  It reuses the **Balance** arithmetic, but every list, total and **Split
  Method** rule would then have to skip these **Expenses**.
