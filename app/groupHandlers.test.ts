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

  it("edits an Expense in the open Group, then deletes it", () => {
    const first = handlersFor(twoGroups());
    first.handlers.onAddExpense({
      description: "Dinner",
      amount: "100",
      payerId: "id-2",
      memberIds: ["id-2", "id-3"],
    });
    const added = only(first.changes)[0]?.expenses[0];
    const second = handlersFor(only(first.changes));
    const edited = second.handlers.onEditExpense(added?.id ?? "", {
      description: "Lunch",
      amount: "80",
      payerId: "id-3",
      kind: "exact",
      shares: [{ memberId: "id-2", amount: "80" }],
    });
    expect(edited).toBe(true);
    expect(only(second.changes)[0]?.expenses).toEqual([
      {
        id: added?.id,
        description: "Lunch",
        amount: 8000,
        payerId: "id-3",
        splitMethod: {
          kind: "exact",
          shares: [{ memberId: "id-2", amount: 8000 }],
        },
        createdAt: added?.createdAt,
      },
    ]);
    const third = handlersFor(only(second.changes));
    expect(third.handlers.onDeleteExpense(added?.id ?? "")).toBe(true);
    expect(only(third.changes)[0]?.expenses).toEqual([]);
  });

  it("renames the Group and a Member, removes a Member, then deletes the Group", () => {
    const first = handlersFor(twoGroups());
    first.handlers.onRenameGroup("Goa 2026");
    first.handlers.onRenameMember("id-2", "Asha K");
    first.handlers.onRemoveMember("id-3");
    const [renamed, memberRenamed, removed] = first.changes;
    expect(renamed?.ok && renamed.groups[0]?.name).toBe("Goa 2026");
    expect(memberRenamed?.ok && memberRenamed.groups[0]?.members[0]).toEqual({
      id: "id-2",
      name: "Asha K",
    });
    expect(removed?.ok && removed.groups[0]?.members).toHaveLength(1);
    const next = handlersFor(twoGroups());
    expect(next.handlers.onDeleteGroup()).toBe(true);
    expect(only(next.changes).map((group) => group.name)).toEqual(["Flat 4B"]);
  });
});
