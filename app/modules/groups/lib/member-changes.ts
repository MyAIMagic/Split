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
  const found = memberIn(groups, { groupId, memberId });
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
  const found = memberIn(groups, { groupId, memberId });
  if (!found.ok) return found;
  const reason = removalRefusal(found.group, found.member);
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
  { groupId, memberId }: MemberInGroup
): { ok: true; group: Group; member: Member } | { ok: false; reason: string } {
  const group = findGroup(groups, groupId);
  if (!group) return { ok: false, reason: "That Group does not exist." };
  const member = group.members.find((each) => each.id === memberId);
  if (!member) return { ok: false, reason: "That Member does not exist." };
  return { ok: true, group, member };
}

/** Why the Member can't be removed, or null if nothing mentions them. */
function removalRefusal(
  group: Group,
  { id: memberId, name }: Member
): string | null {
  const refused = (why: string) => `${name} can't be removed: ${why}.`;
  for (const expense of group.expenses) {
    const described = `"${expense.description}"`;
    if (expense.payerId === memberId) {
      return refused(`they are the Payer of the Expense ${described}`);
    }
    const mention = splitMethodMention(expense.splitMethod, memberId);
    if (mention !== null) return refused(`${mention} ${described}`);
  }
  if (
    group.settlements.some(
      (each) => each.fromMemberId === memberId || each.toMemberId === memberId
    )
  ) {
    return refused("they are on a Settlement");
  }
  return null;
}

/** How an Expense's Split Method mentions the Member, or null if it does not. */
function splitMethodMention(
  splitMethod: SplitMethod,
  memberId: string
): string | null {
  switch (splitMethod.kind) {
    case "equal":
      return splitMethod.memberIds.includes(memberId)
        ? "they are chosen on the Equal Expense"
        : null;
    case "exact":
      return splitMethod.shares.some((share) => share.memberId === memberId)
        ? "they have an Exact Share of the Expense"
        : null;
  }
}
