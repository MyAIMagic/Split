import { parseAmount } from "./amount";
import {
  describeUnassigned,
  parseShares,
  type TypedShare,
  unassignedOf,
} from "./exact-shares";
import { changeGroup, findGroup, memberIdsOf } from "./find-group";
import { trimText } from "./text";
import type {
  Deps,
  Group,
  Groups,
  GroupsChange,
  Refusal,
  SplitMethod,
} from "./types";

/**
 * The Split Method as typed. Equal (the default): the chosen Members, by id,
 * in the order they are listed. Exact: each Member's Share in rupees, blank
 * for no Share.
 */
export type SplitEntry =
  | { kind?: "equal"; memberIds: readonly string[] }
  | { kind: "exact"; shares: readonly TypedShare[] };

/** An Expense as typed in a Group: the Amount in rupees, the Payer, the Split Method. */
export type ExpenseEntry = {
  description: string;
  amount: string;
  payerId: string;
} & SplitEntry;

/** An Expense as typed, and the Group it goes in. */
export type NewExpense = ExpenseEntry & { groupId: string };

export function addExpense(
  groups: Groups,
  expense: NewExpense,
  deps: Deps
): GroupsChange {
  const group = findGroup(groups, expense.groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const description = trimText(expense.description);
  if (description === null) {
    return { ok: false, reason: "An Expense needs a description." };
  }
  const parsed = parseAmount(expense.amount);
  if (!parsed.ok) return parsed;
  if (!memberIdsOf(group).has(expense.payerId)) {
    return { ok: false, reason: "The Payer must be a Member of the Group." };
  }
  const splitMethod =
    expense.kind === "exact"
      ? exactSplit(group, parsed.amount, expense.shares)
      : equalSplit(group, expense.memberIds);
  if ("ok" in splitMethod) return splitMethod;
  const added = {
    id: deps.newId(),
    description,
    amount: parsed.amount,
    payerId: expense.payerId,
    splitMethod,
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

function equalSplit(
  group: Group,
  chosen: readonly string[]
): SplitMethod | Refusal {
  const inGroup = memberIdsOf(group);
  const memberIds = [...new Set(chosen)];
  if (memberIds.length === 0) {
    return { ok: false, reason: "Choose at least one Member to share it." };
  }
  if (!memberIds.every((memberId) => inGroup.has(memberId))) {
    return {
      ok: false,
      reason: "Every chosen Member must be a Member of the Group.",
    };
  }
  return { kind: "equal", memberIds };
}

function exactSplit(
  group: Group,
  amount: number,
  typed: readonly TypedShare[]
): SplitMethod | Refusal {
  const parsed = parseShares(group, typed);
  if (!parsed.ok) return parsed;
  const unassigned = unassignedOf(amount, parsed.shares);
  if (unassigned !== 0) {
    return {
      ok: false,
      reason: `The Shares must add up to the Amount: ${describeUnassigned(unassigned)}`,
    };
  }
  return { kind: "exact", shares: parsed.shares };
}
