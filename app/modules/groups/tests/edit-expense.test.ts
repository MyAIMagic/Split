import { describe, expect, it } from "vitest";
import {
  balancesOf,
  deleteExpense,
  type EditedExpense,
  type Expense,
  editExpense,
  entryOf,
  expensesNewestFirst,
  type Groups,
  spendingTotal,
} from "../index";
import { ASHA, groupIn, KIRAN, MEERA, RAVI, withExpenses } from "./fixtures";

/**
 * Goa trip with three Expenses: Taxi (id-7, at 100), Dinner (id-8, at 300,
 * ₹900 by Asha, Equal among Asha and Ravi) and Hotel (id-9, at 200).
 */
function trip(): Groups {
  return withExpenses([
    { description: "Taxi", at: 100 },
    { description: "Dinner", amount: "900", memberIds: [ASHA, RAVI], at: 300 },
    { description: "Hotel", at: 200 },
  ]);
}

const DINNER = "id-8";

function expenseIn(groups: Groups, expenseId = DINNER): Expense {
  const expense = groupIn(groups).expenses.find(
    (each) => each.id === expenseId
  );
  if (!expense) throw new Error(`no Expense ${expenseId}`);
  return expense;
}

/** Dinner as it was entered, with these changes. */
function dinnerEdited(change: Partial<EditedExpense>): EditedExpense {
  return {
    groupId: "id-1",
    expenseId: DINNER,
    ...entryOf(expenseIn(trip())),
    ...change,
  } as EditedExpense;
}

function edited(groups: Groups, change: Partial<EditedExpense>): Groups {
  const result = editExpense(groups, dinnerEdited(change));
  if (!result.ok) throw new Error(result.reason);
  return result.groups;
}

describe("entryOf", () => {
  it("gives the chosen Members of an Equal Expense", () => {
    expect(entryOf(expenseIn(trip()))).toEqual({
      description: "Dinner",
      amount: "900.00",
      payerId: ASHA,
      kind: "equal",
      memberIds: [ASHA, RAVI],
    });
  });

  it("gives the Shares of an Exact Expense in rupees, as entered", () => {
    const groups = edited(trip(), {
      amount: "₹1,25,000.55",
      kind: "exact",
      shares: [
        { memberId: MEERA, amount: "125000.50" },
        { memberId: RAVI, amount: "0.05" },
      ],
    });
    expect(entryOf(expenseIn(groups))).toEqual({
      description: "Dinner",
      amount: "125000.55",
      payerId: ASHA,
      kind: "exact",
      shares: [
        { memberId: MEERA, amount: "125000.50" },
        { memberId: RAVI, amount: "0.05" },
      ],
    });
  });

  it("gives back an entry that saves the Expense unchanged", () => {
    const groups = trip();
    expect(edited(groups, {})).toEqual(groups);
  });
});

describe("editExpense", () => {
  it("changes the description, Amount and Payer", () => {
    const expense = expenseIn(
      edited(trip(), { description: " Lunch ", amount: "600", payerId: MEERA })
    );
    expect(expense).toMatchObject({
      description: "Lunch",
      amount: 60000,
      payerId: MEERA,
    });
  });

  it("changes the Split Method from Equal to Exact and back", () => {
    const exact = edited(trip(), {
      kind: "exact",
      shares: [
        { memberId: RAVI, amount: "500" },
        { memberId: MEERA, amount: "400" },
      ],
    });
    expect(expenseIn(exact).splitMethod).toEqual({
      kind: "exact",
      shares: [
        { memberId: RAVI, amount: 50000 },
        { memberId: MEERA, amount: 40000 },
      ],
    });
    const equal = edited(exact, { kind: "equal", memberIds: [MEERA, ASHA] });
    expect(expenseIn(equal).splitMethod).toEqual({
      kind: "equal",
      memberIds: [MEERA, ASHA],
    });
  });

  it("keeps the Expense's id, time and place in the newest-first list", () => {
    const groups = edited(trip(), { description: "Lunch" });
    expect(expenseIn(groups)).toMatchObject({ id: DINNER, createdAt: 300 });
    expect(
      expensesNewestFirst(groupIn(groups)).map((each) => each.description)
    ).toEqual(["Lunch", "Hotel", "Taxi"]);
    expect(groupIn(groups).expenses.map((each) => each.id)).toEqual([
      "id-7",
      DINNER,
      "id-9",
    ]);
  });

  it("changes the Balances and the spending total", () => {
    const groups = edited(trip(), { amount: "300", memberIds: [RAVI] });
    expect(spendingTotal(groupIn(groups))).toBe(50000);
    expect(balancesOf(groupIn(groups))).toEqual([
      { memberId: ASHA, amount: 43332 },
      { memberId: RAVI, amount: -36666 },
      { memberId: MEERA, amount: -6666 },
    ]);
  });

  it("leaves the other Expenses and Groups unchanged", () => {
    const groups = trip();
    const changed = edited(groups, { description: "Lunch" });
    expect(expenseIn(changed, "id-7")).toBe(expenseIn(groups, "id-7"));
    expect(expenseIn(changed, "id-9")).toBe(expenseIn(groups, "id-9"));
    expect(changed[1]).toBe(groups[1]);
  });

  it.each<[string, Partial<EditedExpense>, string]>([
    ["no description", { description: " " }, "An Expense needs a description."],
    ["a bad Amount", { amount: "0" }, "An Amount must be more than zero."],
    [
      "a Payer from another Group",
      { payerId: KIRAN },
      "The Payer must be a Member of the Group.",
    ],
    [
      "no chosen Members",
      { memberIds: [] },
      "Choose at least one Member to share it.",
    ],
    [
      "a chosen Member from another Group",
      { memberIds: [ASHA, KIRAN] },
      "Every chosen Member must be a Member of the Group.",
    ],
    [
      "Exact Shares that do not add up",
      { kind: "exact", shares: [{ memberId: RAVI, amount: "800" }] },
      "The Shares must add up to the Amount: ₹100.00 of the Amount is unassigned.",
    ],
    [
      "no Exact Shares",
      { kind: "exact", shares: [{ memberId: RAVI, amount: "" }] },
      "Enter at least one Share.",
    ],
    [
      "an Expense that does not exist",
      { expenseId: "id-99" },
      "That Expense does not exist.",
    ],
    [
      "a Group that does not exist",
      { groupId: "id-99" },
      "That Group does not exist.",
    ],
  ])("refuses %s and leaves the Expense unchanged", (_, change, reason) => {
    expect(editExpense(trip(), dinnerEdited(change))).toEqual({
      ok: false,
      reason,
    });
  });
});

describe("deleteExpense", () => {
  function deleted(groups: Groups, expenseId = DINNER): Groups {
    const result = deleteExpense(groups, { groupId: "id-1", expenseId });
    if (!result.ok) throw new Error(result.reason);
    return result.groups;
  }

  it("takes the Expense out of the list, the total and the Balances", () => {
    const group = groupIn(deleted(trip()));
    expect(expensesNewestFirst(group).map((each) => each.id)).toEqual([
      "id-9",
      "id-7",
    ]);
    expect(spendingTotal(group)).toBe(20000);
    expect(balancesOf(group)).toEqual([
      { memberId: ASHA, amount: 13332 },
      { memberId: RAVI, amount: -6666 },
      { memberId: MEERA, amount: -6666 },
    ]);
  });

  it("leaves the other Groups unchanged", () => {
    const groups = trip();
    expect(deleted(groups)[1]).toBe(groups[1]);
  });

  it("leaves a Group with no Expenses when the last one goes", () => {
    let groups = trip();
    for (const expenseId of ["id-7", DINNER, "id-9"]) {
      groups = deleted(groups, expenseId);
    }
    expect(groupIn(groups).expenses).toEqual([]);
  });

  it.each([
    [{ groupId: "id-1", expenseId: "id-99" }, "That Expense does not exist."],
    [{ groupId: "id-99", expenseId: DINNER }, "That Group does not exist."],
  ])("refuses %o", (ref, reason) => {
    expect(deleteExpense(trip(), ref)).toEqual({ ok: false, reason });
  });
});
