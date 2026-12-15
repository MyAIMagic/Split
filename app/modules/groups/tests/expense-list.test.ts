import { describe, expect, it } from "vitest";
import { expensesNewestFirst, spendingTotal } from "../index";
import { goaTrip, groupIn, type Recorded, withExpenses } from "./fixtures";

describe("spendingTotal", () => {
  it("is zero with no Expenses", () => {
    expect(spendingTotal(groupIn(goaTrip()))).toBe(0);
  });

  it("adds up the Amounts of the Group's Expenses", () => {
    const groups = withExpenses([{ amount: "100" }, { amount: "250.50" }]);
    expect(spendingTotal(groupIn(groups))).toBe(35050);
  });
});

describe("expensesNewestFirst", () => {
  function descriptions(expenses: Recorded[]): string[] {
    return expensesNewestFirst(groupIn(withExpenses(expenses))).map(
      (expense) => expense.description
    );
  }

  it("lists the Expenses newest first, by the time passed in", () => {
    expect(
      descriptions([
        { description: "Taxi", at: 200 },
        { description: "Dinner", at: 300 },
        { description: "Hotel", at: 100 },
      ])
    ).toEqual(["Dinner", "Taxi", "Hotel"]);
  });

  it("lists the later-added first when two have the same time", () => {
    expect(
      descriptions([
        { description: "Taxi", at: 100 },
        { description: "Dinner", at: 100 },
      ])
    ).toEqual(["Dinner", "Taxi"]);
  });

  it("leaves the Group's Expenses in the order they were added", () => {
    const group = groupIn(withExpenses([{ at: 1 }, { at: 2 }]));
    expensesNewestFirst(group);
    expect(group.expenses.map((each) => each.createdAt)).toEqual([1, 2]);
  });
});
