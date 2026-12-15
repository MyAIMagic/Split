import { changeGroup, findGroup } from "./find-group";
import { trimText } from "./text";
import type { Group, Groups, GroupsChange, Member, SplitMethod } from "./types";

/** The Group, and the Member in it to rename or remove. */
export type MemberInGroup = { groupId: string; memberId: string };

/**
 * Gives a Member a new name. Everything recorded points at the Member's id,
 * so their Expenses, Shares, Settlements and Balance stay as they were.
 */
export function renameMember(
  groups: Groups,
  { groupId, memberId }: MemberInGroup,
  name: string
): GroupsChange {
  const trimmed = trimText(name);
  if (trimmed === null) return { ok: false, reason: "A Member needs a name." };
  const found = memberIn(groups, groupId, memberId);
  if (!found.ok) return found;
  return {
    ok: true,
    groups: changeGroup(groups, groupId, (group) => ({
      ...group,
      members: group.members.map((member) =>
        member.id === memberId ? { ...member, name: trimmed } : member
      ),
    })),
  };
}

/**
 * Removes a Member added by mistake. Refused, with the reason, while any
 * Expense or Settlement mentions them, so Balances never lose money.
 */
export function removeMember(
  groups: Groups,
  { groupId, memberId }: MemberInGroup
): GroupsChange {
  const found = memberIn(groups, groupId, memberId);
  if (!found.ok) return found;
  const reason = whyKept(found.group, found.member);
  if (reason !== null) return { ok: false, reason };
  return {
    ok: true,
    groups: changeGroup(groups, groupId, (group) => ({
      ...group,
      members: group.members.filter((member) => member.id !== memberId),
    })),
  };
}

function memberIn(
  groups: Groups,
  groupId: string,
  memberId: string
): { ok: true; group: Group; member: Member } | { ok: false; reason: string } {
  const group = findGroup(groups, groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const member = group.members.find((each) => each.id === memberId);
  if (!member) return { ok: false, reason: "That Member does not exist." };
  return { ok: true, group, member };
}

/** Why the Member can't be removed, or null if nothing mentions them. */
function whyKept(group: Group, { id: memberId, name }: Member): string | null {
  for (const expense of group.expenses) {
    const on = `"${expense.description}"`;
    if (expense.payerId === memberId) {
      return `${name} can't be removed: they are the Payer of the Expense ${on}.`;
    }
    if (isEntered(expense.splitMethod, memberId)) {
      return expense.splitMethod.kind === "equal"
        ? `${name} can't be removed: they are chosen on the Equal Expense ${on}.`
        : `${name} can't be removed: they have an Exact Share of the Expense ${on}.`;
    }
  }
  if (
    group.settlements.some(
      (each) => each.fromMemberId === memberId || each.toMemberId === memberId
    )
  ) {
    return `${name} can't be removed: they are on a Settlement.`;
  }
  return null;
}

function isEntered(splitMethod: SplitMethod, memberId: string): boolean {
  return splitMethod.kind === "equal"
    ? splitMethod.memberIds.includes(memberId)
    : splitMethod.shares.some((share) => share.memberId === memberId);
}
