import { changeGroup, findGroup } from "./find-group";
import { trimText } from "./text";
import type { Groups, GroupsChange } from "./types";

/** Gives a Group a new name; an empty name is refused. */
export function renameGroup(
  groups: Groups,
  groupId: string,
  name: string
): GroupsChange {
  const trimmed = trimText(name);
  if (trimmed === null) return { ok: false, reason: "A Group needs a name." };
  if (!findGroup(groups, groupId)) {
    return { ok: false, reason: "That Group does not exist." };
  }
  return {
    ok: true,
    groups: changeGroup(groups, groupId, (group) => ({
      ...group,
      name: trimmed,
    })),
  };
}

/** Deletes a Group and everything recorded in it; the rest stay as they were. */
export function deleteGroup(groups: Groups, groupId: string): GroupsChange {
  if (!findGroup(groups, groupId)) {
    return { ok: false, reason: "That Group does not exist." };
  }
  return { ok: true, groups: groups.filter((group) => group.id !== groupId) };
}
