import { describe, expect, it } from "vitest";
import {
  deleteExpense,
  editExpense,
  type Groups,
  type GroupsChange,
} from "~/modules/groups";
import { loadGroups, saveGroups } from "../index";
import { goaTrip } from "./fixtures";

function changed(change: GroupsChange): Groups {
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

/**
 * `goaTrip()` with its Equal Dinner (id-5) made Exact and its Exact Taxi
 * (id-6) made Equal: each Split Method swapped for the other.
 */
function editedGoaTrip(): Groups {
  const dinner = editExpense(goaTrip(), {
    groupId: "id-1",
    expenseId: "id-5",
    description: "Dinner",
    amount: "1,250.50",
    payerId: "id-2",
    kind: "exact",
    shares: [
      { memberId: "id-2", amount: "1,000" },
      { memberId: "id-3", amount: "250.50" },
    ],
  });
  return changed(
    editExpense(changed(dinner), {
      groupId: "id-1",
      expenseId: "id-6",
      description: "Taxi to the airport",
      amount: "600",
      payerId: "id-3",
      memberIds: ["id-3", "id-4"],
    })
  );
}

describe("an edited Expense in saved data", () => {
  it("saves under the current version and loads back as edited", () => {
    const groups = editedGoaTrip();
    const saved = saveGroups(groups);
    expect(JSON.parse(saved).version).toBe(2);
    expect(loadGroups(saved)).toEqual({ ok: true, groups });
  });

  it("keeps its id, its time, its place and the Group's Settlements", () => {
    const [goa] = editedGoaTrip();
    const loaded = loadGroups(saveGroups(editedGoaTrip()));
    const [loadedGoa] = loaded.ok ? loaded.groups : [];
    expect(loadedGoa?.expenses.map((each) => each.id)).toEqual([
      "id-5",
      "id-6",
    ]);
    expect(loadedGoa?.expenses.map((each) => each.splitMethod.kind)).toEqual([
      "exact",
      "equal",
    ]);
    expect(loadedGoa?.expenses[1]?.createdAt).toBe(1000);
    expect(loadedGoa?.settlements).toEqual(goa?.settlements);
  });

  it("saves and loads a Group after an Expense is deleted", () => {
    const groups = changed(
      deleteExpense(goaTrip(), { groupId: "id-1", expenseId: "id-5" })
    );
    expect(loadGroups(saveGroups(groups))).toEqual({ ok: true, groups });
  });
});
