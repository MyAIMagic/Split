import {
  addMember,
  createGroup,
  type Deps,
  type Groups,
  type Outcome,
} from "../index";

export const NOW = 1_765_000_000_000;

/** A fixed clock and IDs that count up: "id-1", "id-2", ... */
export function fixedDeps(): Deps {
  let count = 0;
  return {
    now: () => NOW,
    newId: () => {
      count += 1;
      return `id-${count}`;
    },
  };
}

export function groupsOf(outcome: Outcome): Groups {
  if (!outcome.ok) throw new Error(`Refused: ${outcome.reason}`);
  return outcome.groups;
}

/** "Goa trip" with Asha, Ravi and Meera, added in that order. */
export function goaTrip(deps: Deps = fixedDeps()): Groups {
  let groups = groupsOf(createGroup([], "Goa trip", deps));
  const groupId = groups[0].id;
  for (const name of ["Asha", "Ravi", "Meera"]) {
    groups = groupsOf(addMember(groups, { groupId, name }, deps));
  }
  return groups;
}
