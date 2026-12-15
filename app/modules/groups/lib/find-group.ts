import type { Group, Groups } from "./types";

/** The Group with this id, or undefined if there is none. */
export function findGroup(groups: Groups, groupId: string): Group | undefined {
  return groups.find((group) => group.id === groupId);
}

/** The name of the Member with this id in the Group, or "" if there is none. */
export function memberName(group: Group, memberId: string): string {
  return group.members.find((member) => member.id === memberId)?.name ?? "";
}

/** The ids of the Group's Members, to check who belongs to it. */
export function memberIdsOf(group: Group): Set<string> {
  return new Set(group.members.map((member) => member.id));
}

/** The Groups with this one Group changed by `change`; the rest as they were. */
export function changeGroup(
  groups: Groups,
  groupId: string,
  change: (group: Group) => Group
): Groups {
  return groups.map((group) => (group.id === groupId ? change(group) : group));
}
