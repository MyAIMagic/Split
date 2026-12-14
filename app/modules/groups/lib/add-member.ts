import { findGroup } from "./find-group";
import { trimName } from "./name";
import type { Deps, Groups, GroupsChange } from "./types";

/** The Group to add to, and the new Member's name. */
export type NewMember = { groupId: string; name: string };

export function addMember(
  groups: Groups,
  { groupId, name }: NewMember,
  deps: Deps
): GroupsChange {
  const trimmed = trimName(name);
  if (trimmed === null) return { ok: false, reason: "A Member needs a name." };
  if (!findGroup(groups, groupId)) {
    return { ok: false, reason: "That Group does not exist." };
  }
  return {
    ok: true,
    groups: groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            members: [...group.members, { id: deps.newId(), name: trimmed }],
          }
        : group
    ),
  };
}
