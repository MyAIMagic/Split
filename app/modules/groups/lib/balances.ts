import { formatAmount, type Paise } from "./amount";
import { sharesOf } from "./shares";
import type { Balance, Expense, Group } from "./types";

/**
 * Every Member's Balance, in Member order: what they paid as Payer minus
 * their Shares. The Balances of a Group add up to zero.
 */
export function balancesOf(group: Group): Balance[] {
  const balances = new Map<string, Paise>();
  const change = (memberId: string, amount: Paise) =>
    balances.set(memberId, (balances.get(memberId) ?? 0) + amount);
  for (const expense of group.expenses) {
    change(expense.payerId, expense.amount);
    for (const share of sharesOf(expense)) {
      change(share.memberId, -share.amount);
    }
  }
  return group.members.map((member) => ({
    memberId: member.id,
    amount: balances.get(member.id) ?? 0,
  }));
}

/** A Balance in words: "Asha is owed ₹450.00", "Ravi owes ₹200.00". */
export function describeBalance(name: string, amount: Paise): string {
  if (amount > 0) return `${name} is owed ${formatAmount(amount)}`;
  if (amount < 0) return `${name} owes ${formatAmount(-amount)}`;
  return `${name} is settled`;
}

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
