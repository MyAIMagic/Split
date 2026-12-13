import type { Deps, Groups, Outcome } from "./types";

export function createGroup(groups: Groups, name: string, deps: Deps): Outcome {
  const trimmed = name.trim();
  if (trimmed === "") return { ok: false, reason: "A Group needs a name." };
  const group = {
    id: deps.newId(),
    name: trimmed,
    createdAt: deps.now(),
    members: [],
  };
  return { ok: true, groups: [...groups, group] };
}
