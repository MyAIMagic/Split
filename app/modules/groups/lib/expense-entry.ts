import { formatTypedAmount, parseAmount } from "./amount";
import {
  describeUnassigned,
  parseShares,
  type TypedShare,
  unassignedOf,
} from "./exact-shares";
import { memberIdsOf } from "./find-group";
import { trimText } from "./text";
import type { Expense, Group, Refusal, SplitMethod } from "./types";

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

/** What an Expense keeps of what was typed, before it gets an id and a time. */
type ParsedExpense = Omit<Expense, "id" | "createdAt">;

/**
 * The Expense as typed, checked against every Expense rule for this Group, or
 * a refusal with the reason for the first rule it breaks.
 */
export function parseExpense(
  group: Group,
  entry: ExpenseEntry
): { ok: true; expense: ParsedExpense } | Refusal {
  const description = trimText(entry.description);
  if (description === null) {
    return { ok: false, reason: "An Expense needs a description." };
  }
  const parsed = parseAmount(entry.amount);
  if (!parsed.ok) return parsed;
  if (!memberIdsOf(group).has(entry.payerId)) {
    return { ok: false, reason: "The Payer must be a Member of the Group." };
  }
  const splitMethod =
    entry.kind === "exact"
      ? exactSplit(group, parsed.amount, entry.shares)
      : equalSplit(group, entry.memberIds);
  if ("ok" in splitMethod) return splitMethod;
  return {
    ok: true,
    expense: {
      description,
      amount: parsed.amount,
      payerId: entry.payerId,
      splitMethod,
    },
  };
}

/**
 * What was entered for an Expense, as the Expense form shows it for editing:
 * the Amount and any Exact Shares in rupees, the chosen Members for Equal.
 */
export function entryOf(expense: Expense): ExpenseEntry {
  const { description, payerId, splitMethod } = expense;
  const typed = {
    description,
    amount: formatTypedAmount(expense.amount),
    payerId,
  };
  if (splitMethod.kind === "exact") {
    return {
      ...typed,
      kind: "exact",
      shares: splitMethod.shares.map((share) => ({
        memberId: share.memberId,
        amount: formatTypedAmount(share.amount),
      })),
    };
  }
  return { ...typed, kind: "equal", memberIds: [...splitMethod.memberIds] };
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
