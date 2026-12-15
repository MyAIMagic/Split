import { describe, expect, it } from "vitest";
import {
  addExpense,
  balancesOf,
  describeBalance,
  expensesNewestFirst,
  type Groups,
  type NewExpense,
  spendingTotal,
} from "../index";
import { ASHA, fixedDeps, goaTrip, groupIn, MEERA, RAVI } from "./fixtures";

type Recorded = Partial<NewExpense> & { at?: number };

/** Goa trip with these Expenses added in order, each at its own time. */
function withExpenses(expenses: Recorded[], deps = fixedDeps()): Groups {
  let groups = goaTrip(deps);
  for (const [index, { at = index, ...expense }] of expenses.entries()) {
    const change = addExpense(
      groups,
      {
        groupId: "id-1",
        description: `Expense ${index + 1}`,
        amount: "100",
        payerId: ASHA,
        memberIds: [ASHA, RAVI, MEERA],
        ...expense,
      },
      { now: () => at, newId: deps.newId }
    );
    if (!change.ok) throw new Error(change.reason);
    groups = change.groups;
  }
  return groups;
}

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
