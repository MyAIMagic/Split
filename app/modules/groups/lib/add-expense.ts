import { parseAmount } from "./amount";
import { findGroup } from "./find-group";
import { trimName } from "./name";
import type { Deps, Groups, GroupsChange } from "./types";

/**
 * An Equal Expense as typed: the Amount in rupees, the Payer and the chosen
 * Members, by id, in the order they are listed.
 */
export type NewExpense = {
  groupId: string;
  description: string;
  amount: string;
  payerId: string;
  memberIds: readonly string[];
};

export function addExpense(
  groups: Groups,
  expense: NewExpense,
  deps: Deps
): GroupsChange {
  const group = findGroup(groups, expense.groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const description = trimName(expense.description);
  if (description === null) {
    return { ok: false, reason: "An Expense needs a description." };
  }
  const parsed = parseAmount(expense.amount);
  if (!parsed.ok) return parsed;
  const inGroup = new Set(group.members.map((member) => member.id));
  if (!inGroup.has(expense.payerId)) {
    return { ok: false, reason: "The Payer must be a Member of the Group." };
  }
  const memberIds = [...new Set(expense.memberIds)];
  if (memberIds.length === 0) {
    return { ok: false, reason: "Choose at least one Member to share it." };
  }
  if (!memberIds.every((memberId) => inGroup.has(memberId))) {
    return {
      ok: false,
      reason: "Every chosen Member must be a Member of the Group.",
    };
  }
  const added = {
    id: deps.newId(),
    description,
    amount: parsed.amount,
    payerId: expense.payerId,
    splitMethod: { kind: "equal" as const, memberIds },
    createdAt: deps.now(),
  };
  return {
    ok: true,
    groups: groups.map((each) =>
      each === group ? { ...each, expenses: [...each.expenses, added] } : each
    ),
  };
}
