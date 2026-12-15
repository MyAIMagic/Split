import { type ExpenseEntry, parseExpense } from "./expense-entry";
import { changeGroup, findGroup } from "./find-group";
import type { Expense, Group, Groups, GroupsChange, Refusal } from "./types";

/** Which Expense, in which Group. */
export type ExpenseRef = { groupId: string; expenseId: string };

/** An Expense as typed again, and the Expense it replaces. */
export type EditedExpense = ExpenseEntry & ExpenseRef;

/**
 * Replace what was entered for an Expense. It keeps its id, its time and its
 * place among the Group's Expenses. An edit that breaks any Expense rule is
 * refused and leaves the Expense as it was.
 */
export function editExpense(
  groups: Groups,
  edited: EditedExpense
): GroupsChange {
  const found = findExpense(groups, edited);
  if ("ok" in found) return found;
  const parsed = parseExpense(found.group, edited);
  if (!parsed.ok) return parsed;
  const { id, createdAt } = found.expense;
  const expense = { id, ...parsed.expense, createdAt };
  return changeExpenses(groups, found.group, (expenses) =>
    expenses.map((each) => (each === found.expense ? expense : each))
  );
}

/** Delete an Expense: it no longer counts anywhere. */
export function deleteExpense(groups: Groups, ref: ExpenseRef): GroupsChange {
  const found = findExpense(groups, ref);
  if ("ok" in found) return found;
  return changeExpenses(groups, found.group, (expenses) =>
    expenses.filter((each) => each !== found.expense)
  );
}

function findExpense(
  groups: Groups,
  ref: ExpenseRef
): { group: Group; expense: Expense } | Refusal {
  const group = findGroup(groups, ref.groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const expense = group.expenses.find((each) => each.id === ref.expenseId);
  if (!expense) return { ok: false, reason: "That Expense does not exist." };
  return { group, expense };
}

function changeExpenses(
  groups: Groups,
  group: Group,
  change: (expenses: readonly Expense[]) => Expense[]
): GroupsChange {
  return {
    ok: true,
    groups: changeGroup(groups, group.id, (each) => ({
      ...each,
      expenses: change(each.expenses),
    })),
  };
}
