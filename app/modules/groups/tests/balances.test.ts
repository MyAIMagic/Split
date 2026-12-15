import { describe, expect, it } from "vitest";
import { balancesOf, describeBalance } from "../index";
import {
  ASHA,
  goaTrip,
  groupIn,
  MEERA,
  RAVI,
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

  it("always adds up to exactly zero", () => {
    const members = [ASHA, RAVI, MEERA];
    let seed = 7;
    const next = (below: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % below;
    };
    for (let round = 0; round < 50; round += 1) {
      const expenses = Array.from({ length: 1 + next(6) }, () => ({
        amount: ((1 + next(1000000)) / 100).toFixed(2),
        payerId: members[next(3)],
        memberIds: members.filter(() => next(2) === 1),
      })).filter((expense) => expense.memberIds.length > 0);
      const sum = balances(expenses).reduce((total, each) => total + each, 0);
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
