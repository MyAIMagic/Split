import type { Group, Groups } from "./types";

/** The Group with this id, or undefined if there is none. */
export function findGroup(groups: Groups, groupId: string): Group | undefined {
  return groups.find((group) => group.id === groupId);
}

/** The name of the Member with this id in the Group, or "" if there is none. */
export function memberName(group: Group, memberId: string): string {
  return group.members.find((member) => member.id === memberId)?.name ?? "";
}
