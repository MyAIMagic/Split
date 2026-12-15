import {
  addExpense,
  addMember,
  createGroup,
  type Groups,
} from "~/modules/groups";

/**
 * "Goa trip" (id-1) with Asha (id-2), Ravi (id-3) and Meera (id-4) and a
 * ₹1,250.50 Equal Expense (id-5) paid by Asha among Asha and Ravi, a ₹500
 * Exact Expense (id-6) paid by Ravi with Shares ₹300.25 for Asha and ₹199.75
 * for Meera, and an empty Group "Flat 4B" (id-7).
 */
export function goaTrip(): Groups {
  let count = 0;
  const deps = { now: () => 1000, newId: () => `id-${++count}` };
  let change = createGroup([], "Goa trip", deps);
  for (const name of ["Asha", "Ravi", "Meera"]) {
    if (!change.ok) break;
    change = addMember(change.groups, { groupId: "id-1", name }, deps);
  }
  if (!change.ok) throw new Error(change.reason);
  change = addExpense(
    change.groups,
    {
      groupId: "id-1",
      description: "Dinner",
      amount: "1,250.50",
      payerId: "id-2",
      memberIds: ["id-2", "id-3"],
    },
    deps
  );
  if (!change.ok) throw new Error(change.reason);
  change = addExpense(
    change.groups,
    {
      groupId: "id-1",
      description: "Taxi",
      amount: "500",
      payerId: "id-3",
      kind: "exact",
      shares: [
        { memberId: "id-2", amount: "300.25" },
        { memberId: "id-3", amount: "" },
        { memberId: "id-4", amount: "199.75" },
      ],
    },
    deps
  );
  if (!change.ok) throw new Error(change.reason);
  change = createGroup(change.groups, "Flat 4B", deps);
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

/** The saved form of `goaTrip()`, as plain data to damage in a test. */
export function savedGoaTrip(): Record<string, unknown> {
  return JSON.parse(JSON.stringify({ version: 1, groups: goaTrip() }));
}

/** A path into saved data: keys and list positions. */
export type Path = readonly (string | number)[];

/**
 * Sets the value at `path` in `data`, or deletes it when `value` is
 * `undefined`. Every step but the last must already exist.
 */
export function setAt(data: unknown, path: Path, value: unknown): void {
  const parent = path
    .slice(0, -1)
    .reduce<unknown>(
      (inside, key) => (inside as Record<string | number, unknown>)[key],
      data
    ) as Record<string | number, unknown>;
  const last = path[path.length - 1] as string | number;
  if (value === undefined) delete parent[last];
  else parent[last] = value;
}
