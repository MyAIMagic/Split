import type { Deps, Groups, Outcome } from "./types";

export function addMember(
  groups: Groups,
  member: { readonly groupId: string; readonly name: string },
  deps: Deps
): Outcome {
  const name = member.name.trim();
  if (name === "") return { ok: false, reason: "A Member needs a name." };
  if (!groups.some((group) => group.id === member.groupId)) {
    return { ok: false, reason: "That Group no longer exists." };
  }
  const added = { id: deps.newId(), name, addedAt: deps.now() };
  return {
    ok: true,
    groups: groups.map((group) =>
      group.id === member.groupId
        ? { ...group, members: [...group.members, added] }
        : group
    ),
  };
}
