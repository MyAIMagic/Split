# Split

A small app where a group of friends records shared expenses and sees who owes
whom.

## Language

**Amount**:
A sum of money in Indian rupees (INR), counted in whole paise. ₹1,250.50 is the
**Amount** 125050.
_Avoid_: Price, cost, value, cents

**Group**:
A set of **Members** who share expenses, such as "Goa trip". Each **Group**
stands alone: nothing in it depends on another **Group**.
_Avoid_: Trip, circle, party

**Member**:
One person in a **Group**. A **Member** belongs to exactly one **Group**; the
same person in two **Groups** is two **Members**. A **Member** can be removed
only while no **Expense**, **Share** or **Settlement** mentions them.
_Avoid_: Friend, participant, user, person

**Expense**:
One purchase recorded in a **Group**: a description, an **Amount**, one
**Payer** and one or more **Shares**.
_Avoid_: Bill, transaction, cost, charge

**Payer**:
The one **Member** who paid the whole **Amount** of an **Expense**. The
**Payer** may or may not have a **Share** of it.
_Avoid_: Paid by, lender, buyer

**Share**:
The part of an **Expense** that one **Member** owes. The **Shares** of an
**Expense** go to any subset of the **Group**'s **Members** and add up exactly
to its **Amount**.
_Avoid_: Portion, cut, part, owed amount

**Split Method**:
How an **Expense** is divided into **Shares**: **Equal**, **Exact** or
**Percentage**. The **Shares** are always worked out from the **Split Method**
and what was entered for it.
_Avoid_: Split, split type, mode

**Equal**:
The **Split Method** that gives each chosen **Member** the same **Share**.

**Exact**:
The **Split Method** where the **Amount** of each **Share** is entered by hand.
_Avoid_: Unequal, custom, manual

**Percentage**:
The **Split Method** where a percentage is entered for each **Member**, and
each **Share** is that percentage of the **Amount**.
_Avoid_: Ratio, proportion

**Balance**:
What one **Member** has paid minus what they owe in a **Group**, counting
**Settlements** they made and received. A positive
**Balance** means the **Member** is owed; a negative one means they owe. The
**Balances** of a **Group** always add up to zero.
_Avoid_: Net, total, debt, credit

**Owes**:
Has a negative **Balance**: "Ravi owes ₹200".
_Avoid_: Borrowed, is in debt

**Is owed**:
Has a positive **Balance**: "Asha is owed ₹450".
_Avoid_: Lent, is in credit

**Settled**:
Has a **Balance** of exactly zero.
_Avoid_: Even, square, clear

**Settlement**:
A recorded payment of an **Amount** from one **Member** to another in the same
**Group**, made to pay back what they owe. It is not an **Expense**.
_Avoid_: Payment, repayment, transfer

**Settle-up Plan**:
A short list of suggested **Settlements** that would leave every **Member**
of a **Group** **Settled**. It is always worked out from the current
**Balances**. It is short, not guaranteed to be the shortest possible.
_Avoid_: Suggestions, simplify debts, optimal plan, fewest payments
