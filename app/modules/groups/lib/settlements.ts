import { formatAmount, type Paise, parseAmount } from "./amount";
import { findGroup } from "./find-group";
import type { SuggestedSettlement } from "./settle-up-plan";
import type { Deps, Group, Groups, GroupsChange, Settlement } from "./types";

/**
 * A Settlement as typed by hand: the Amount in rupees, and who paid whom,
 * by Member id.
 */
export type NewSettlement = {
  groupId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: string;
};

/** Records a Settlement typed by hand, for any valid Amount. */
export function recordSettlement(
  groups: Groups,
  settlement: NewSettlement,
  deps: Deps
): GroupsChange {
  const parsed = parseAmount(settlement.amount);
  if (!parsed.ok) return parsed;
  return record(groups, { ...settlement, amount: parsed.amount }, deps);
}

/**
 * One Settlement the Settle-up Plan suggests, as it stands, and the Group it
 * is suggested for.
 */
export type SuggestedInGroup = SuggestedSettlement & { groupId: string };

/** Records one Settlement the Settle-up Plan suggests, in one step. */
export function recordSuggestedSettlement(
  groups: Groups,
  suggested: SuggestedInGroup,
  deps: Deps
): GroupsChange {
  if (!Number.isSafeInteger(suggested.amount) || suggested.amount <= 0) {
    return { ok: false, reason: "A Settlement needs an Amount above zero." };
  }
  return record(groups, suggested, deps);
}

function record(
  groups: Groups,
  settlement: SuggestedInGroup,
  deps: Deps
): GroupsChange {
  const group = findGroup(groups, settlement.groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const inGroup = new Set(group.members.map((member) => member.id));
  if (
    !inGroup.has(settlement.fromMemberId) ||
    !inGroup.has(settlement.toMemberId)
  ) {
    return {
      ok: false,
      reason: "A Settlement must be between two Members of the Group.",
    };
  }
  if (settlement.fromMemberId === settlement.toMemberId) {
    return {
      ok: false,
      reason: "A Member can't make a Settlement to themselves.",
    };
  }
  const { fromMemberId, toMemberId, amount } = settlement;
  const added: Settlement = {
    id: deps.newId(),
    fromMemberId,
    toMemberId,
    amount,
    createdAt: deps.now(),
  };
  return {
    ok: true,
    groups: groups.map((each) =>
      each === group
        ? { ...each, settlements: [...each.settlements, added] }
        : each
    ),
  };
}

/** Deletes a Settlement recorded by mistake. */
export function deleteSettlement(
  groups: Groups,
  groupId: string,
  settlementId: string
): GroupsChange {
  const group = findGroup(groups, groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const kept = group.settlements.filter((each) => each.id !== settlementId);
  if (kept.length === group.settlements.length) {
    return { ok: false, reason: "That Settlement does not exist." };
  }
  return {
    ok: true,
    groups: groups.map((each) =>
      each === group ? { ...each, settlements: kept } : each
    ),
  };
}

/** The Group's Settlements, newest first; the later-recorded first on a tie. */
export function settlementsNewestFirst(group: Group): Settlement[] {
  return [...group.settlements]
    .reverse()
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** A recorded Settlement in words: "Ravi paid Asha ₹200.00". */
export function describeRecordedSettlement(
  fromName: string,
  toName: string,
  amount: Paise
): string {
  return `${fromName} paid ${toName} ${formatAmount(amount)}`;
}
