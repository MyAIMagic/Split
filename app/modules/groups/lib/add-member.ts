import type { Deps, Groups, Outcome } from "./types";

/** The Group to add to, and the new Member's name. */
export type NewMember = { groupId: string; name: string };

export function addMember(
  groups: Groups,
  { groupId, name }: NewMember,
  deps: Deps
): Outcome {
  const trimmed = name.trim();
  if (trimmed === "") return { ok: false, reason: "A Member needs a name." };
  if (!groups.some((group) => group.id === groupId)) {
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
