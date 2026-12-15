import { describe, expect, it } from "vitest";
import {
  addMember,
  balancesOf,
  createGroup,
  type Groups,
  type GroupsChange,
} from "~/modules/groups";
import { groupHandlers } from "./groupHandlers";

/** "Goa trip" with Asha and Ravi, and "Flat 4B" with no Members. */
function twoGroups(): Groups {
  let count = 0;
  const deps = { now: () => 1000, newId: () => `id-${++count}` };
  let change: GroupsChange = createGroup([], "Goa trip", deps);
  for (const name of ["Asha", "Ravi"]) {
    if (!change.ok) break;
    change = addMember(change.groups, { groupId: "id-1", name }, deps);
  }
  if (!change.ok) throw new Error(change.reason);
  change = createGroup(change.groups, "Flat 4B", deps);
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

/** The handlers for Goa trip, and every change they hand on. */
function handlersFor(groups: Groups) {
  const changes: GroupsChange[] = [];
  const handlers = groupHandlers(groups, "id-1", (change) => {
    changes.push(change);
    return change.ok;
  });
  return { handlers, changes };
}

function only(changes: GroupsChange[]): Groups {
  const [change] = changes;
  if (changes.length !== 1 || !change?.ok) throw new Error("no one change");
  return change.groups;
}

describe("groupHandlers", () => {
  it("records a suggested Settlement in the open Group", () => {
    const { handlers, changes } = handlersFor(twoGroups());
    const made = handlers.onRecordSuggested({
      fromMemberId: "id-3",
      toMemberId: "id-2",
      amount: 500,
    });
    expect(made).toBe(true);
    const [goa] = only(changes);
    expect(goa && balancesOf(goa).map((each) => each.amount)).toEqual([
      -500, 500,
    ]);
  });

  it("records a Settlement typed by hand, then deletes it", () => {
    const { handlers, changes } = handlersFor(twoGroups());
    handlers.onRecordSettlement({
      fromMemberId: "id-2",
      toMemberId: "id-3",
      amount: "₹12.50",
    });
    const [goa] = only(changes);
    const recorded = goa?.settlements[0];
    expect(recorded?.amount).toBe(1250);
    const next = handlersFor(only(changes));
    expect(next.handlers.onDeleteSettlement(recorded?.id ?? "")).toBe(true);
    expect(only(next.changes)[0]?.settlements).toEqual([]);
  });

  it("hands on a refusal and says no change was made", () => {
    const { handlers, changes } = handlersFor(twoGroups());
    const made = handlers.onRecordSettlement({
      fromMemberId: "id-2",
      toMemberId: "id-2",
      amount: "10",
    });
    expect(made).toBe(false);
    expect(changes).toEqual([
      { ok: false, reason: "A Member can't make a Settlement to themselves." },
    ]);
  });

  it("adds a Member and an Expense to the open Group", () => {
    const { handlers, changes } = handlersFor(twoGroups());
    handlers.onAddMember("Meera");
    expect(only(changes)[0]?.members.map((each) => each.name)).toEqual([
      "Asha",
      "Ravi",
      "Meera",
    ]);
    const next = handlersFor(twoGroups());
    next.handlers.onAddExpense({
      description: "Dinner",
      amount: "100",
      payerId: "id-2",
      memberIds: ["id-2", "id-3"],
    });
    expect(only(next.changes)[0]?.expenses).toHaveLength(1);
  });
});
