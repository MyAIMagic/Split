import { trimText } from "./text";
import type { Deps, Groups, GroupsChange } from "./types";

export function createGroup(
  groups: Groups,
  name: string,
  deps: Deps
): GroupsChange {
  const trimmed = trimText(name);
  if (trimmed === null) return { ok: false, reason: "A Group needs a name." };
  return {
    ok: true,
    groups: [
      ...groups,
      {
        id: deps.newId(),
        name: trimmed,
        createdAt: deps.now(),
        members: [],
        expenses: [],
        settlements: [],
      },
    ],
  };
}
