import type { Group, Groups } from "./types";

/** The Group with this id, or undefined if there is none. */
export function findGroup(groups: Groups, groupId: string): Group | undefined {
  return groups.find((group) => group.id === groupId);
}
