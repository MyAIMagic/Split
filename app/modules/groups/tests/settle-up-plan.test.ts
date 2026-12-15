import { describe, expect, it } from "vitest";
import {
  balancesOf,
  createGroup,
  describeSettlement,
  type Group,
  settleUpPlan,
} from "../index";
import {
  ASHA,
  fixedDeps,
  goaTrip,
  groupIn,
  MEERA,
  RAVI,
  randomGroups,
  type Recorded,
  withExpenses,
} from "./fixtures";

function planFor(expenses: Recorded[]) {
  return settleUpPlan(groupIn(withExpenses(expenses)));
}

/** Each Member's Balance after every suggested Settlement is made. */
function balancesAfterPlan(group: Group): number[] {
  const balances = new Map(
    balancesOf(group).map((each) => [each.memberId, each.amount])
  );
  for (const settlement of settleUpPlan(group)) {
    const from = balances.get(settlement.fromMemberId) ?? Number.NaN;
    const to = balances.get(settlement.toMemberId) ?? Number.NaN;
    balances.set(settlement.fromMemberId, from + settlement.amount);
    balances.set(settlement.toMemberId, to - settlement.amount);
  }
  return [...balances.values()];
}

describe("settleUpPlan", () => {
  it("is empty for a Group with no Members", () => {
    const groups = createGroup([], "Empty", fixedDeps());
    if (!groups.ok) throw new Error(groups.reason);
    expect(settleUpPlan(groupIn(groups.groups))).toEqual([]);
  });

  it("is empty when every Member is Settled", () => {
    expect(settleUpPlan(groupIn(goaTrip()))).toEqual([]);
    expect(
      planFor([
        { amount: "300", payerId: ASHA },
        { amount: "300", payerId: RAVI },
        { amount: "300", payerId: MEERA },
      ])
    ).toEqual([]);
  });

  it("has the Member who owes pay the Member who is owed", () => {
    expect(
      planFor([{ amount: "200", payerId: ASHA, memberIds: [RAVI] }])
    ).toEqual([{ fromMemberId: RAVI, toMemberId: ASHA, amount: 20000 }]);
  });

  it("matches the Member who owes the most with the one owed the most", () => {
    // Asha is owed ₹500, Ravi is owed ₹100, Meera owes ₹600.
    expect(
      planFor([
        { amount: "500", payerId: ASHA, memberIds: [MEERA] },
        { amount: "100", payerId: RAVI, memberIds: [MEERA] },
      ])
    ).toEqual([
      { fromMemberId: MEERA, toMemberId: ASHA, amount: 50000 },
      { fromMemberId: MEERA, toMemberId: RAVI, amount: 10000 },
    ]);
    // Asha is owed ₹600, Ravi owes ₹100, Meera owes ₹500.
    expect(
      planFor([
        { amount: "100", payerId: ASHA, memberIds: [RAVI] },
        { amount: "500", payerId: ASHA, memberIds: [MEERA] },
      ])
    ).toEqual([
      { fromMemberId: MEERA, toMemberId: ASHA, amount: 50000 },
      { fromMemberId: RAVI, toMemberId: ASHA, amount: 10000 },
    ]);
  });

  it("settles the smaller of the two amounts each time", () => {
    // Asha is owed ₹100, Ravi is owed ₹200, Meera owes ₹300.
    expect(
      planFor([
        { amount: "100", payerId: ASHA, memberIds: [MEERA] },
        { amount: "200", payerId: RAVI, memberIds: [MEERA] },
      ])
    ).toEqual([
      { fromMemberId: MEERA, toMemberId: RAVI, amount: 20000 },
      { fromMemberId: MEERA, toMemberId: ASHA, amount: 10000 },
    ]);
  });

  it("breaks a tie between Members who owe by Member order", () => {
    // Asha is owed ₹300, Ravi and Meera each owe ₹150.
    expect(
      planFor([{ amount: "300", payerId: ASHA, memberIds: [MEERA, RAVI] }])
    ).toEqual([
      { fromMemberId: RAVI, toMemberId: ASHA, amount: 15000 },
      { fromMemberId: MEERA, toMemberId: ASHA, amount: 15000 },
    ]);
  });

  it("breaks a tie between Members who are owed by Member order", () => {
    // Asha and Ravi are each owed ₹100, Meera owes ₹200.
    expect(
      planFor([
        { amount: "100", payerId: RAVI, memberIds: [MEERA] },
        { amount: "100", payerId: ASHA, memberIds: [MEERA] },
      ])
    ).toEqual([
      { fromMemberId: MEERA, toMemberId: ASHA, amount: 10000 },
      { fromMemberId: MEERA, toMemberId: RAVI, amount: 10000 },
    ]);
  });

  it("always gives the same plan for the same Balances", () => {
    const expenses: Recorded[] = [
      { amount: "100" },
      { amount: "250.50", payerId: RAVI, memberIds: [ASHA, MEERA] },
    ];
    expect(planFor(expenses)).toEqual(planFor([...expenses].reverse()));
  });

  it("leaves every Member Settled when every Settlement is made", () => {
    for (const group of randomGroups(11, 100)) {
      expect(balancesAfterPlan(group)).toEqual(group.members.map(() => 0));
    }
  });

  it("has at most Members − 1 Settlements, each a positive Amount", () => {
    const groups = randomGroups(11, 100);
    // The random Groups must reach the bound, or this test checks nothing.
    expect(
      groups.some(
        (group) =>
          group.members.length > 2 &&
          settleUpPlan(group).length === group.members.length - 1
      )
    ).toBe(true);
    for (const group of groups) {
      const plan = settleUpPlan(group);
      expect(plan.length).toBeLessThanOrEqual(
        Math.max(group.members.length - 1, 0)
      );
      for (const settlement of plan) {
        expect(settlement.amount).toBeGreaterThan(0);
        expect(settlement.fromMemberId).not.toBe(settlement.toMemberId);
      }
    }
  });
});

describe("describeSettlement", () => {
  it.each([
    {
      from: "Ravi",
      to: "Asha",
      amount: 20000,
      words: "Ravi pays Asha ₹200.00",
    },
    {
      from: "Meera",
      to: "Ravi",
      amount: 12500050,
      words: "Meera pays Ravi ₹1,25,000.50",
    },
  ])("puts $words in words", ({ from, to, amount, words }) => {
    expect(describeSettlement(from, to, amount)).toBe(words);
  });
});
