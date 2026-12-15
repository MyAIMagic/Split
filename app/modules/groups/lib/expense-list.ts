import type { Paise } from "./amount";
import type { Expense, Group } from "./types";

/** What the Group spent: the sum of its Expenses' Amounts. */
export function spendingTotal(group: Group): Paise {
  return group.expenses.reduce((total, expense) => total + expense.amount, 0);
}

/** The Group's Expenses, newest first; the later-added first on a tie. */
export function expensesNewestFirst(group: Group): Expense[] {
  return [...group.expenses]
    .reverse()
    .sort((a, b) => b.createdAt - a.createdAt);
}
