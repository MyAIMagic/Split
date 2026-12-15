import { describe, expect, it } from "vitest";
import {
  balancesOf,
  type Groups,
  type GroupsChange,
  recordSettlement,
  removeMember,
  renameMember,
  sharesOf,
} from "../index";
import {
  ASHA,
  fixedDeps,
  goaTrip,
  groupIn,
  KIRAN,
  MEERA,
  RAVI,
  withExpenses,
} from "./fixtures";

function changed(change: GroupsChange): Groups {
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

function names(groups: Groups): string[] {
  return groupIn(groups).members.map((member) => member.name);
}

/** Goa trip with a Settlement from one Member to another. */
function withSettlement(fromMemberId: string, toMemberId: string): Groups {
  return changed(
    recordSettlement(
      goaTrip(),
      { groupId: "id-1", fromMemberId, toMemberId, amount: "50" },
      fixedDeps()
    )
  );
}

describe("renameMember", () => {
  it("renames the Member, trimmed, keeping their place in the Group", () => {
    const groups = changed(
      renameMember(goaTrip(), { groupId: "id-1", memberId: RAVI }, " Ravi K ")
    );
    expect(names(groups)).toEqual(["Asha", "Ravi K", "Meera"]);
    expect(groupIn(groups).members[1]?.id).toBe(RAVI);
  });

  it("keeps their Expenses, Shares, Settlements and Balance", () => {
    const before = changed(
      recordSettlement(
        withExpenses([{ payerId: RAVI }, {}]),
        { groupId: "id-1", fromMemberId: RAVI, toMemberId: ASHA, amount: "5" },
        fixedDeps()
      )
    );
    const after = changed(
      renameMember(before, { groupId: "id-1", memberId: RAVI }, "Ravi K")
    );
    const [was, is] = [groupIn(before), groupIn(after)];
    expect(is.expenses).toBe(was.expenses);
    expect(is.settlements).toBe(was.settlements);
    expect(is.expenses.map(sharesOf)).toEqual(was.expenses.map(sharesOf));
    expect(balancesOf(is)).toEqual(balancesOf(was));
    expect(after[1]).toBe(before[1]);
  });

  it.each(["", "  "])("refuses the name %j with a reason", (name) => {
    expect(
      renameMember(goaTrip(), { groupId: "id-1", memberId: RAVI }, name)
    ).toEqual({ ok: false, reason: "A Member needs a name." });
  });

  it("refuses a Member of another Group", () => {
    expect(
      renameMember(goaTrip(), { groupId: "id-1", memberId: KIRAN }, "Kiran")
    ).toEqual({ ok: false, reason: "That Member does not exist." });
  });

  it("refuses a Group that does not exist", () => {
    expect(
      renameMember(goaTrip(), { groupId: "id-9", memberId: RAVI }, "Ravi")
    ).toEqual({ ok: false, reason: "That Group does not exist." });
  });
});

describe("removeMember", () => {
  it("removes a Member nothing mentions, leaving the rest in order", () => {
    const before = withExpenses([{ memberIds: [ASHA, RAVI] }]);
    const groups = changed(
      removeMember(before, { groupId: "id-1", memberId: MEERA })
    );
    expect(names(groups)).toEqual(["Asha", "Ravi"]);
    expect(groups[1]).toBe(before[1]);
    expect(names(before)).toEqual(["Asha", "Ravi", "Meera"]);
  });

  it("refuses a Member who is a Payer", () => {
    const groups = withExpenses([
      { description: "Taxi", payerId: MEERA, memberIds: [ASHA] },
    ]);
    expect(removeMember(groups, { groupId: "id-1", memberId: MEERA })).toEqual({
      ok: false,
      reason:
        'Meera can\'t be removed: they are the Payer of the Expense "Taxi".',
    });
  });

  it("refuses a Member chosen on an Equal Expense", () => {
    const groups = withExpenses([
      { memberIds: [ASHA] },
      { description: "Dinner", memberIds: [ASHA, MEERA] },
    ]);
    expect(removeMember(groups, { groupId: "id-1", memberId: MEERA })).toEqual({
      ok: false,
      reason:
        'Meera can\'t be removed: they are chosen on the Equal Expense "Dinner".',
    });
  });

  it("refuses a Member with an Exact entry", () => {
    const groups = withExpenses([
      {
        description: "Lunch",
        kind: "exact",
        shares: [
          { memberId: ASHA, amount: "40" },
          { memberId: RAVI, amount: "" },
          { memberId: MEERA, amount: "60" },
        ],
      },
    ]);
    expect(removeMember(groups, { groupId: "id-1", memberId: MEERA })).toEqual({
      ok: false,
      reason:
        'Meera can\'t be removed: they have an Exact Share of the Expense "Lunch".',
    });
    expect(removeMember(groups, { groupId: "id-1", memberId: RAVI }).ok).toBe(
      true
    );
  });

  it("refuses the Member who paid a Settlement", () => {
    expect(
      removeMember(withSettlement(MEERA, ASHA), {
        groupId: "id-1",
        memberId: MEERA,
      })
    ).toEqual({
      ok: false,
      reason: "Meera can't be removed: they are on a Settlement.",
    });
  });

  it("refuses the Member who received a Settlement", () => {
    expect(
      removeMember(withSettlement(ASHA, MEERA), {
        groupId: "id-1",
        memberId: MEERA,
      })
    ).toEqual({
      ok: false,
      reason: "Meera can't be removed: they are on a Settlement.",
    });
  });

  it("removes a Member while a Settlement between two others stands", () => {
    const groups = changed(
      removeMember(withSettlement(RAVI, ASHA), {
        groupId: "id-1",
        memberId: MEERA,
      })
    );
    expect(names(groups)).toEqual(["Asha", "Ravi"]);
  });

  it("refuses a Member of another Group", () => {
    expect(
      removeMember(goaTrip(), { groupId: "id-1", memberId: KIRAN })
    ).toEqual({ ok: false, reason: "That Member does not exist." });
  });

  it("refuses a Group that does not exist", () => {
    expect(
      removeMember(goaTrip(), { groupId: "id-9", memberId: RAVI })
    ).toEqual({
      ok: false,
      reason: "That Group does not exist.",
    });
  });
});
