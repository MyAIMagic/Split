import {
  addExpense,
  addMember,
  createGroup,
  findGroup,
  type Group,
  type Groups,
  type TypedShare,
} from "../index";

/** A fixed clock and an ID maker that counts up: id-1, id-2, ... */
export function fixedDeps(now = 1000) {
  let count = 0;
  return {
    now: () => now,
    newId: () => {
      count += 1;
      return `id-${count}`;
    },
  };
}

/**
 * The Group "Goa trip" (id-1) with Asha (id-2), Ravi (id-3) and Meera
 * (id-4), and a second Group "Flat 4B" (id-5) with Kiran (id-6). Pass the
 * same `deps` on so new ids keep counting up.
 */
export function goaTrip(deps = fixedDeps()): Groups {
  let change = createGroup([], "Goa trip", deps);
  for (const name of ["Asha", "Ravi", "Meera"]) {
    if (!change.ok) break;
    change = addMember(change.groups, { groupId: "id-1", name }, deps);
  }
  if (!change.ok) throw new Error(change.reason);
  change = createGroup(change.groups, "Flat 4B", deps);
  if (!change.ok) throw new Error(change.reason);
  change = addMember(change.groups, { groupId: "id-5", name: "Kiran" }, deps);
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

export const ASHA = "id-2";
export const RAVI = "id-3";
export const MEERA = "id-4";
export const KIRAN = "id-6";

/** The Group with this id; throws if there is none. */
export function groupIn(groups: Groups, groupId = "id-1"): Group {
  const group = findGroup(groups, groupId);
  if (!group) throw new Error(`no Group ${groupId}`);
  return group;
}

/**
 * An Expense to record: anything left out is ₹100 by Asha, Equal among all
 * three. Give `kind: "exact"` and `shares` for an Exact Expense.
 */
export type Recorded = Partial<{
  groupId: string;
  description: string;
  amount: string;
  payerId: string;
}> &
  (
    | { memberIds?: readonly string[] }
    | { kind: "exact"; shares: readonly TypedShare[] }
  ) & { at?: number };

/** Goa trip with these Expenses added in order, each at its own time. */
export function withExpenses(expenses: Recorded[], deps = fixedDeps()): Groups {
  let groups = goaTrip(deps);
  for (const [index, { at = index, ...expense }] of expenses.entries()) {
    const recorded = {
      groupId: "id-1",
      description: `Expense ${index + 1}`,
      amount: "100",
      payerId: ASHA,
      ...expense,
    };
    const change = addExpense(
      groups,
      "shares" in recorded
        ? recorded
        : { memberIds: [ASHA, RAVI, MEERA], ...recorded },
      { now: () => at, newId: deps.newId }
    );
    if (!change.ok) throw new Error(change.reason);
    groups = change.groups;
  }
  return groups;
}

/**
 * `count` Groups (each id-1) of one to eight Members "M", each with one to six
 * Equal or Exact Expenses of random Amounts, Payers, Members and Shares. The same `seed` always gives
 * the same Groups.
 */
export function randomGroups(seed: number, count: number): Group[] {
  let state = seed >>> 0;
  const next = (below: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * below);
  };
  return Array.from({ length: count }, () => randomGroup(next));
}

function randomGroup(next: (below: number) => number): Group {
  const deps = fixedDeps();
  let groups = createGroup([], "Group", deps);
  for (let count = 1 + next(8); groups.ok && count > 0; count -= 1) {
    groups = addMember(groups.groups, { groupId: "id-1", name: "M" }, deps);
  }
  if (!groups.ok) throw new Error(groups.reason);
  const members = groupIn(groups.groups).members.map((each) => each.id);
  for (let count = 1 + next(6); count > 0; count -= 1) {
    const chosen = members.filter(() => next(2) === 1);
    const memberIds = chosen.length > 0 ? chosen : members;
    const amount = 1 + next(1000000);
    const typed = {
      groupId: "id-1",
      description: "Expense",
      amount: rupees(amount),
      payerId: members[next(members.length)] ?? "",
    };
    const change = addExpense(
      groups.groups,
      next(2) === 1
        ? { ...typed, memberIds }
        : {
            ...typed,
            kind: "exact",
            shares: randomShares(next, amount, memberIds),
          },
      deps
    );
    if (!change.ok) throw new Error(change.reason);
    groups = change;
  }
  return groupIn(groups.groups);
}

function rupees(paise: number): string {
  return (paise / 100).toFixed(2);
}

/** Random Exact Shares of `amount` paise for some of `memberIds`. */
function randomShares(
  next: (below: number) => number,
  amount: number,
  memberIds: readonly string[]
): TypedShare[] {
  let rest = amount;
  return memberIds.map((memberId, index) => {
    const share = index === memberIds.length - 1 ? rest : next(rest + 1);
    rest -= share;
    return { memberId, amount: share === 0 ? "" : rupees(share) };
  });
}
