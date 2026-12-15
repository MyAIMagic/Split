import { describe, expect, it } from "vitest";
import {
  currentVersion,
  loadGroups,
  NEWER_VERSION,
  saveGroups,
  UNREADABLE,
  type Upgrade,
} from "../index";
import {
  goaTrip,
  type Path,
  savedGoaTrip,
  savedGoaTripVersion1,
  setAt,
} from "./fixtures";

/** Where things are in `savedGoaTrip()`. */
const group: Path = ["groups", 0];
const member = [...group, "members", 0];
const expense = [...group, "expenses", 0];
const splitMethod = [...expense, "splitMethod"];
const exactSplitMethod = [...group, "expenses", 1, "splitMethod"];
const exactShare = [...exactSplitMethod, "shares", 0];
const settlement = [...group, "settlements", 0];

const refusedAsUnreadable = { ok: false, reason: UNREADABLE };

function loadObject(data: unknown) {
  return loadGroups(JSON.stringify(data));
}

describe("saveGroups", () => {
  it("saves the Groups under version 2", () => {
    expect(currentVersion()).toBe(2);
    expect(JSON.parse(saveGroups(goaTrip()))).toEqual({
      version: 2,
      groups: goaTrip(),
    });
  });
});

describe("loadGroups", () => {
  it("gives back the same Groups, Members, Equal and Exact Expenses and Settlements", () => {
    const groups = goaTrip();
    expect(groups[0]?.expenses.map((each) => each.splitMethod.kind)).toEqual([
      "equal",
      "exact",
    ]);
    expect(groups[0]?.settlements).toHaveLength(1);
    expect(loadGroups(saveGroups(groups))).toEqual({ ok: true, groups });
  });

  it("gives back no Groups when none were saved", () => {
    expect(loadGroups(saveGroups([]))).toEqual({ ok: true, groups: [] });
  });

  it.each([null, undefined, ""])("gives an empty start for %j", (saved) => {
    expect(loadGroups(saved)).toEqual({ ok: true, groups: [] });
  });

  it("keeps only the fields a Group has", () => {
    const saved = savedGoaTrip();
    for (const path of [
      group,
      member,
      expense,
      splitMethod,
      exactSplitMethod,
      exactShare,
      settlement,
    ]) {
      setAt(saved, [...path, "extra"], "x");
    }
    expect(loadObject(saved)).toEqual({ ok: true, groups: goaTrip() });
  });

  it("says why it refused, and that it will not save over the data", () => {
    expect(NEWER_VERSION).toMatch(/newer version of Split/);
    expect(UNREADABLE).toMatch(/can't be read/);
    for (const reason of [NEWER_VERSION, UNREADABLE]) {
      expect(reason).toMatch(/Split will not save over them\.$/);
    }
  });

  it("refuses a newer version", () => {
    const saved = { ...savedGoaTrip(), version: 3 };
    expect(loadObject(saved)).toEqual({ ok: false, reason: NEWER_VERSION });
  });

  it.each([
    ["not JSON", "{"],
    ["JSON null", "null"],
    ["a list", "[]"],
    ["a number", "1"],
  ])("refuses %s as unreadable", (_, saved) => {
    expect(loadGroups(saved)).toEqual(refusedAsUnreadable);
  });

  it.each([
    ["no version", undefined],
    ["version 0", 0],
    ["version 1.5", 1.5],
    ["version '1'", "1"],
  ])("refuses %s as unreadable", (_, version) => {
    expect(loadObject({ ...savedGoaTrip(), version })).toEqual(
      refusedAsUnreadable
    );
  });

  const damaged: [string, Path, unknown][] = [
    ["no groups", ["groups"], undefined],
    ["groups that are not a list", ["groups"], {}],
    ["a Group that is null", group, null],
    ["a Group that is a list", group, []],
    ["a Group that is text", group, "Goa trip"],
    ["a Group with no id", [...group, "id"], undefined],
    ["a Group with a number name", [...group, "name"], 1],
    ["a Group with no createdAt", [...group, "createdAt"], undefined],
    ["a Group with text createdAt", [...group, "createdAt"], "1000"],
    ["a Group with no members", [...group, "members"], undefined],
    ["a Group with no expenses", [...group, "expenses"], undefined],
    ["a Member that is null", member, null],
    ["a Member with no id", [...member, "id"], undefined],
    ["a Member with no name", [...member, "name"], undefined],
    ["an Expense that is null", expense, null],
    ["an Expense with no id", [...expense, "id"], undefined],
    ["an Expense with no description", [...expense, "description"], undefined],
    ["an Expense with no payerId", [...expense, "payerId"], undefined],
    ["an Expense with no createdAt", [...expense, "createdAt"], undefined],
    ["an Amount in rupees", [...expense, "amount"], 1250.5],
    ["an Amount as text", [...expense, "amount"], "125050"],
    ["a zero Amount", [...expense, "amount"], 0],
    ["a negative Amount", [...expense, "amount"], -1],
    ["an Amount too large to be exact", [...expense, "amount"], 2 ** 53],
    ["an Expense with no Split Method", splitMethod, undefined],
    ["an unknown Split Method", [...splitMethod, "kind"], "shares"],
    ["Equal with no chosen Members", [...splitMethod, "memberIds"], undefined],
    ["Equal with a number Member id", [...splitMethod, "memberIds", 0], 2],
    ["Exact with no Shares", [...exactSplitMethod, "shares"], undefined],
    ["Exact with Shares not a list", [...exactSplitMethod, "shares"], {}],
    ["an Exact Share that is null", exactShare, null],
    ["an Exact Share with no memberId", [...exactShare, "memberId"], undefined],
    ["an Exact Share with a number memberId", [...exactShare, "memberId"], 2],
    ["an Exact Share in rupees", [...exactShare, "amount"], 300.25],
    ["an Exact Share of zero", [...exactShare, "amount"], 0],
    ["an Exact Share with no Amount", [...exactShare, "amount"], undefined],
    ["a Group with no settlements", [...group, "settlements"], undefined],
    ["settlements that are not a list", [...group, "settlements"], {}],
    ["a Settlement that is null", settlement, null],
    ["a Settlement with no id", [...settlement, "id"], undefined],
    [
      "a Settlement with no from-Member",
      [...settlement, "fromMemberId"],
      undefined,
    ],
    ["a Settlement with a number to-Member", [...settlement, "toMemberId"], 3],
    ["a Settlement with a zero Amount", [...settlement, "amount"], 0],
    ["a Settlement with an Amount in rupees", [...settlement, "amount"], 1.5],
    ["a Settlement with no createdAt", [...settlement, "createdAt"], undefined],
  ];

  it.each(damaged)("refuses %s as unreadable", (_, path, value) => {
    const saved = savedGoaTrip();
    setAt(saved, path, value);
    expect(loadObject(saved)).toEqual(refusedAsUnreadable);
  });

  it("loads an Amount of one paisa", () => {
    const saved = savedGoaTrip();
    setAt(saved, [...expense, "amount"], 1);
    const loaded = loadObject(saved);
    expect(loaded.ok && loaded.groups[0]?.expenses[0]?.amount).toBe(1);
  });
});

describe("version 1 to 2", () => {
  it("gives every version 1 Group no Settlements", () => {
    const groups = goaTrip().map((each) => ({ ...each, settlements: [] }));
    expect(loadObject(savedGoaTripVersion1())).toEqual({ ok: true, groups });
  });

  it("keeps a version 1 Exact Expense and its Shares as they were", () => {
    const loaded = loadObject(savedGoaTripVersion1());
    expect(loaded.ok && loaded.groups[0]?.expenses[1]?.splitMethod).toEqual({
      kind: "exact",
      shares: [
        { memberId: "id-2", amount: 30025 },
        { memberId: "id-4", amount: 19975 },
      ],
    });
  });

  it("refuses a version 1 Exact Share in rupees as unreadable", () => {
    const saved = savedGoaTripVersion1();
    setAt(saved, [...exactShare, "amount"], 300.25);
    expect(loadObject(saved)).toEqual(refusedAsUnreadable);
  });

  it("drops anything a version 1 Group said about Settlements", () => {
    const saved = savedGoaTripVersion1();
    setAt(saved, [...group, "settlements"], [{ id: "x" }]);
    const loaded = loadObject(saved);
    expect(loaded.ok && loaded.groups[0]?.settlements).toEqual([]);
  });

  it.each([
    ["no groups", ["groups"], undefined],
    ["groups that are not a list", ["groups"], {}],
    ["a Group that is null", group, null],
    ["a Group that is text", group, "Goa trip"],
    ["a Group with no id", [...group, "id"], undefined],
  ] as [string, Path, unknown][])(
    "refuses version 1 data with %s as unreadable",
    (_, path, value) => {
      const saved = savedGoaTripVersion1();
      setAt(saved, path, value);
      expect(loadObject(saved)).toEqual(refusedAsUnreadable);
    }
  );
});

describe("upgrade steps", () => {
  /** Fake steps for versions 1 → 2 → 3 that record the order they ran in. */
  function fakeSteps(ran: string[]): Upgrade[] {
    return [
      (older) => {
        ran.push("1 to 2");
        return { version: 2, groupList: older.groups };
      },
      (older) => {
        ran.push("2 to 3");
        return { version: 3, groups: older.groupList };
      },
    ];
  }

  it("makes the current version one more than the number of steps", () => {
    expect(currentVersion(fakeSteps([]))).toBe(3);
  });

  it("saves under the current version", () => {
    const saved = JSON.parse(saveGroups([], fakeSteps([])));
    expect(saved.version).toBe(3);
  });

  it("runs every step, in order, on the oldest version", () => {
    const ran: string[] = [];
    const loaded = loadGroups(saveGroups(goaTrip(), []), fakeSteps(ran));
    expect(ran).toEqual(["1 to 2", "2 to 3"]);
    expect(loaded).toEqual({ ok: true, groups: goaTrip() });
  });

  it("runs only the steps after the saved version", () => {
    const ran: string[] = [];
    const saved = JSON.stringify({ version: 2, groupList: goaTrip() });
    const loaded = loadGroups(saved, fakeSteps(ran));
    expect(ran).toEqual(["2 to 3"]);
    expect(loaded).toEqual({ ok: true, groups: goaTrip() });
  });

  it("runs no step on the current version", () => {
    const ran: string[] = [];
    const saved = saveGroups(goaTrip(), fakeSteps([]));
    expect(loadGroups(saved, fakeSteps(ran))).toEqual({
      ok: true,
      groups: goaTrip(),
    });
    expect(ran).toEqual([]);
  });

  it("refuses data a step can't upgrade", () => {
    const broken: Upgrade[] = [() => null];
    expect(loadGroups(saveGroups(goaTrip(), []), broken)).toEqual(
      refusedAsUnreadable
    );
  });
});
