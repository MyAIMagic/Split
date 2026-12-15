import { type ExpenseEntry, parseExpense } from "./expense-entry";
import { changeGroup, findGroup } from "./find-group";
import type { Deps, Groups, GroupsChange } from "./types";

/** An Expense as typed, and the Group it goes in. */
export type NewExpense = ExpenseEntry & { groupId: string };

export function addExpense(
  groups: Groups,
  expense: NewExpense,
  deps: Deps
): GroupsChange {
  const group = findGroup(groups, expense.groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const parsed = parseExpense(group, expense);
  if (!parsed.ok) return parsed;
  const added = {
    id: deps.newId(),
    ...parsed.expense,
    createdAt: deps.now(),
  };
  return {
    ok: true,
    groups: changeGroup(groups, group.id, (each) => ({
      ...each,
      expenses: [...each.expenses, added],
    })),
  };
}
