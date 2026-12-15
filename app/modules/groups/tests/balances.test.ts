import { describe, expect, it } from "vitest";
import { balancesOf, describeBalance } from "../index";
import {
  ASHA,
  goaTrip,
  groupIn,
  MEERA,
  RAVI,
  randomGroups,
  type Recorded,
  withExpenses,
} from "./fixtures";

function balances(expenses: Recorded[]): number[] {
  return balancesOf(groupIn(withExpenses(expenses))).map((each) => each.amount);
}

describe("balancesOf", () => {
  it("is Settled for every Member of a Group with no Expenses", () => {
    expect(balancesOf(groupIn(goaTrip()))).toEqual([
      { memberId: ASHA, amount: 0 },
      { memberId: RAVI, amount: 0 },
      { memberId: MEERA, amount: 0 },
    ]);
  });

  it("is what each Member paid as Payer minus their Shares", () => {
    expect(balances([{ amount: "100" }])).toEqual([6666, -3333, -3333]);
  });

  it("counts a Payer with no Share", () => {
    expect(
      balances([{ amount: "600", payerId: RAVI, memberIds: [ASHA, MEERA] }])
    ).toEqual([-30000, 60000, -30000]);
  });

  it("adds up every Expense", () => {
    expect(
      balances([
        { amount: "900" },
        { amount: "300", payerId: RAVI, memberIds: [RAVI, MEERA] },
      ])
    ).toEqual([60000, -15000, -45000]);
  });

  it("always adds up to exactly zero, whatever the Group's size", () => {
    const groups = randomGroups(7, 50);
    expect(new Set(groups.map((group) => group.members.length)).size).toBe(8);
    for (const group of groups) {
      const sum = balancesOf(group).reduce(
        (total, each) => total + each.amount,
        0
      );
      expect(sum).toBe(0);
    }
  });
});

describe("describeBalance", () => {
  it.each([
    ["Asha", 45000, "Asha is owed ₹450.00"],
    ["Ravi", -20000, "Ravi owes ₹200.00"],
    ["Meera", 0, "Meera is settled"],
    ["Asha", 1, "Asha is owed ₹0.01"],
    ["Ravi", -1, "Ravi owes ₹0.01"],
    ["Asha", 12500050, "Asha is owed ₹1,25,000.50"],
  ])("labels %s's Balance of %d as %j", (name, amount, words) => {
    expect(describeBalance(name, amount)).toBe(words);
  });
});
