import { formatAmount, type Paise, parseAmount } from "./amount";
import { memberName } from "./find-group";
import type { Group, Refusal, Share } from "./types";

/** One Member's Share of an Exact Expense as typed, in rupees. */
export type TypedShare = { memberId: string; amount: string };

/**
 * The Shares typed for an Exact Expense, in paise, in the order they are
 * listed. A blank Share is no Share. Each other Share goes through the
 * Amounts parser; the first bad one is refused with its message.
 */
export function parseShares(
  group: Group,
  typed: readonly TypedShare[]
): { ok: true; shares: Share[] } | Refusal {
  const shares: Share[] = [];
  for (const { memberId, amount } of typed) {
    if (amount.trim() === "") continue;
    if (!group.members.some((member) => member.id === memberId)) {
      return {
        ok: false,
        reason: "Every Share must be for a Member of the Group.",
      };
    }
    if (shares.some((share) => share.memberId === memberId)) {
      return { ok: false, reason: "A Member can have only one Share." };
    }
    const parsed = parseAmount(amount);
    if (!parsed.ok) {
      return {
        ok: false,
        reason: `${memberName(group, memberId)}'s Share: ${parsed.reason}`,
      };
    }
    shares.push({ memberId, amount: parsed.amount });
  }
  if (shares.length === 0) {
    return { ok: false, reason: "Enter at least one Share." };
  }
  return { ok: true, shares };
}

/** How much of the Amount the Shares leave unassigned; below zero is too much. */
export function unassignedOf(amount: Paise, shares: readonly Share[]): Paise {
  return shares.reduce((rest, share) => rest - share.amount, amount);
}

/** The unassigned Amount in words. */
export function describeUnassigned(unassigned: Paise): string {
  if (!Number.isSafeInteger(unassigned)) {
    return "The Shares are far more than the Amount.";
  }
  if (unassigned > 0) {
    return `${formatAmount(unassigned)} of the Amount is unassigned.`;
  }
  if (unassigned < 0) {
    return `The Shares are ${formatAmount(-unassigned)} more than the Amount.`;
  }
  return "All of the Amount is assigned.";
}

/**
 * What the Expense form shows while Exact Shares are typed: how much of the
 * typed Amount is still unassigned. Blank and bad Shares count as nothing.
 */
export function describeTypedUnassigned(
  typedAmount: string,
  typed: readonly TypedShare[]
): string {
  const amount = parseAmount(typedAmount);
  if (!amount.ok) return "Enter the Amount to see how much is unassigned.";
  const shares = typed.flatMap(({ memberId, amount: typedShare }) => {
    const parsed = parseAmount(typedShare);
    return parsed.ok ? [{ memberId, amount: parsed.amount }] : [];
  });
  return describeUnassigned(unassignedOf(amount.amount, shares));
}
