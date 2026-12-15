import { describe, expect, it } from "vitest";
import {
  balancesOf,
  deleteSettlement,
  describeRecordedSettlement,
  type Groups,
  type GroupsChange,
  type NewSettlement,
  recordSettlement,
  recordSuggestedSettlement,
  settlementsNewestFirst,
  settleUpPlan,
  spendingTotal,
} from "../index";
import {
  ASHA,
  fixedDeps,
  goaTrip,
  groupIn,
  KIRAN,
  MEERA,
  RAVI,
  randomGroups,
  withExpenses,
} from "./fixtures";

function changed(change: GroupsChange): Groups {
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

/** Ravi pays Asha ₹100, typed by hand; anything given replaces that. */
function byHand(
  groups: Groups,
  settlement: Partial<NewSettlement> = {},
  deps = { now: () => 5000, newId: () => "settlement-1" }
): GroupsChange {
  return recordSettlement(
    groups,
    {
      groupId: "id-1",
      fromMemberId: RAVI,
      toMemberId: ASHA,
      amount: "100",
      ...settlement,
    },
    deps
  );
}

function amounts(groups: Groups): number[] {
  return balancesOf(groupIn(groups)).map((each) => each.amount);
}

describe("recordSettlement", () => {
  it("records a Settlement with its Members, Amount, id and time", () => {
    const groups = changed(byHand(goaTrip(), { amount: "₹1,250.50" }));
    expect(groupIn(groups).settlements).toEqual([
      {
        id: "settlement-1",
        fromMemberId: RAVI,
        toMemberId: ASHA,
        amount: 125050,
        createdAt: 5000,
      },
    ]);
    expect(groupIn(groups).expenses).toEqual([]);
  });

  it("leaves the other Groups alone", () => {
    const before = goaTrip();
    const after = changed(byHand(before));
    expect(groupIn(after, "id-5")).toBe(groupIn(before, "id-5"));
    expect(groupIn(before).settlements).toEqual([]);
  });

  it("raises the from-Member's Balance and lowers the to-Member's", () => {
    const groups = withExpenses([{ amount: "300" }]);
    expect(amounts(groups)).toEqual([20000, -10000, -10000]);
    expect(amounts(changed(byHand(groups, { amount: "60" })))).toEqual([
      14000, -4000, -10000,
    ]);
  });

  it("can be partial, unplanned, or between any two Members", () => {
    const groups = changed(
      byHand(goaTrip(), {
        fromMemberId: ASHA,
        toMemberId: MEERA,
        amount: "0.01",
      })
    );
    expect(amounts(groups)).toEqual([1, 0, -1]);
  });

  it.each([
    ["to themselves", { toMemberId: RAVI }, /to themselves/],
    ["from outside the Group", { fromMemberId: KIRAN }, /Members of the Group/],
    ["to outside the Group", { toMemberId: KIRAN }, /Members of the Group/],
    ["to an unknown Member", { toMemberId: "nobody" }, /Members of the Group/],
    ["in an unknown Group", { groupId: "nowhere" }, /does not exist/],
    ["with a zero Amount", { amount: "0" }, /./],
    ["with a negative Amount", { amount: "-5" }, /./],
    ["with an Amount that is not a number", { amount: "abc" }, /./],
  ])("refuses a Settlement %s, with a reason", (_, settlement, reason) => {
    const change = byHand(goaTrip(), settlement);
    expect(change.ok).toBe(false);
    expect(!change.ok && change.reason).toMatch(reason);
  });

  it("refuses a Member to themselves even outside the Group", () => {
    const change = byHand(goaTrip(), {
      fromMemberId: KIRAN,
      toMemberId: KIRAN,
    });
    expect(!change.ok && change.reason).toMatch(/Members of the Group/);
  });
});

describe("recordSuggestedSettlement", () => {
  it("records a suggestion in one step and the plan recalculates", () => {
    const groups = withExpenses([{ amount: "300" }]);
    const [first, second] = settleUpPlan(groupIn(groups));
    if (!first) throw new Error("no suggestion");
    expect(first).toEqual({
      fromMemberId: RAVI,
      toMemberId: ASHA,
      amount: 10000,
    });
    const after = changed(
      recordSuggestedSettlement(
        groups,
        { ...first, groupId: "id-1" },
        fixedDeps()
      )
    );
    expect(groupIn(after).settlements).toHaveLength(1);
    expect(settleUpPlan(groupIn(after))).toEqual([second]);
    expect(amounts(after)).toEqual([10000, 0, -10000]);
  });

  it("leaves every Member Settled once the whole plan is recorded", () => {
    for (const group of randomGroups(11, 20)) {
      let groups: Groups = [group];
      for (const suggested of settleUpPlan(group)) {
        groups = changed(
          recordSuggestedSettlement(
            groups,
            { ...suggested, groupId: "id-1" },
            fixedDeps()
          )
        );
      }
      expect(amounts(groups).every((amount) => amount === 0)).toBe(true);
      expect(settleUpPlan(groupIn(groups))).toEqual([]);
    }
  });

  it.each([0, -100, 1.5, Number.NaN])("refuses an Amount of %d", (amount) => {
    const change = recordSuggestedSettlement(
      goaTrip(),
      { groupId: "id-1", fromMemberId: RAVI, toMemberId: ASHA, amount },
      fixedDeps()
    );
    expect(change).toEqual({
      ok: false,
      reason: "A Settlement needs an Amount above zero.",
    });
  });

  it("refuses a suggestion to the same Member", () => {
    const change = recordSuggestedSettlement(
      goaTrip(),
      { groupId: "id-1", fromMemberId: RAVI, toMemberId: RAVI, amount: 1 },
      fixedDeps()
    );
    expect(change).toEqual({
      ok: false,
      reason: "A Member can't make a Settlement to themselves.",
    });
  });

  it("refuses a suggestion for an unknown Group", () => {
    const change = recordSuggestedSettlement(
      goaTrip(),
      { groupId: "nowhere", fromMemberId: RAVI, toMemberId: ASHA, amount: 1 },
      fixedDeps()
    );
    expect(change).toEqual({ ok: false, reason: "That Group does not exist." });
  });
});

describe("Balances with Settlements", () => {
  it("always add up to exactly zero", () => {
    for (const group of randomGroups(3, 30)) {
      let groups: Groups = [group];
      const [from, to] = group.members;
      if (from && to) {
        groups = changed(
          recordSettlement(
            groups,
            {
              groupId: "id-1",
              fromMemberId: from.id,
              toMemberId: to.id,
              amount: "123.45",
            },
            fixedDeps()
          )
        );
      }
      expect(amounts(groups).reduce((sum, each) => sum + each, 0)).toBe(0);
    }
  });
});

describe("spendingTotal", () => {
  it("does not count Settlements", () => {
    const groups = changed(byHand(withExpenses([{ amount: "300" }])));
    expect(spendingTotal(groupIn(groups))).toBe(30000);
  });
});

describe("settlementsNewestFirst", () => {
  it("lists the Settlements newest first, the later-recorded first on a tie", () => {
    let groups = goaTrip();
    for (const [id, at] of [
      ["s-1", 1],
      ["s-2", 3],
      ["s-3", 2],
      ["s-4", 3],
    ] as const) {
      groups = changed(byHand(groups, {}, { now: () => at, newId: () => id }));
    }
    expect(settlementsNewestFirst(groupIn(groups)).map((s) => s.id)).toEqual([
      "s-4",
      "s-2",
      "s-3",
      "s-1",
    ]);
    expect(groupIn(groups).settlements.map((s) => s.id)).toEqual([
      "s-1",
      "s-2",
      "s-3",
      "s-4",
    ]);
  });
});

describe("deleteSettlement", () => {
  it("removes the Settlement and restores the Balances", () => {
    const before = withExpenses([{ amount: "300" }]);
    const recorded = changed(byHand(before, { amount: "60" }));
    const kept = changed(
      byHand(recorded, { amount: "1" }, { now: () => 1, newId: () => "keep" })
    );
    const deleted = changed(deleteSettlement(kept, "id-1", "settlement-1"));
    expect(groupIn(deleted).settlements.map((s) => s.id)).toEqual(["keep"]);
    expect(amounts(deleted)).toEqual([19900, -9900, -10000]);
    expect(groupIn(deleted, "id-5")).toBe(groupIn(kept, "id-5"));
  });

  it("refuses a Settlement that does not exist", () => {
    expect(deleteSettlement(goaTrip(), "id-1", "nothing")).toEqual({
      ok: false,
      reason: "That Settlement does not exist.",
    });
  });

  it("refuses an unknown Group", () => {
    expect(deleteSettlement(goaTrip(), "nowhere", "settlement-1")).toEqual({
      ok: false,
      reason: "That Group does not exist.",
    });
  });
});

describe("describeRecordedSettlement", () => {
  it("says who paid whom, in rupees", () => {
    expect(describeRecordedSettlement("Ravi", "Asha", 12500050)).toBe(
      "Ravi paid Asha ₹1,25,000.50"
    );
  });
});
