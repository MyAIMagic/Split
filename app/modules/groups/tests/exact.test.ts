import { describe, expect, it } from "vitest";
import {
  addExpense,
  balancesOf,
  describeTypedUnassigned,
  type Groups,
  type NewExpense,
  settleUpPlan,
  sharesOf,
  type TypedShare,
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

/** Typed Shares for Asha, Ravi and Meera, in that order. */
function typed(asha: string, ravi: string, meera: string): TypedShare[] {
  return [
    { memberId: ASHA, amount: asha },
    { memberId: RAVI, amount: ravi },
    { memberId: MEERA, amount: meera },
  ];
}

function exactDinner(
  shares: readonly TypedShare[],
  amount = "₹1,000"
): NewExpense {
  return {
    groupId: "id-1",
    description: "Dinner",
    amount,
    payerId: ASHA,
    kind: "exact",
    shares,
  };
}

function record(expense: NewExpense) {
  return addExpense(goaTrip(), expense, fixedDeps(5000));
}

function recorded(expense: NewExpense): Groups {
  const change = record(expense);
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

function refusal(expense: NewExpense): string {
  const change = record(expense);
  if (change.ok) throw new Error("not refused");
  return change.reason;
}

describe("addExpense with the Exact Split Method", () => {
  it("saves each Member's Share in paise, not the typed rupees", () => {
    const [saved] = groupIn(
      recorded(exactDinner(typed("₹450.50", "349.50", "200")))
    ).expenses;
    expect(saved).toEqual({
      id: "id-1",
      description: "Dinner",
      amount: 100000,
      payerId: ASHA,
      splitMethod: {
        kind: "exact",
        shares: [
          { memberId: ASHA, amount: 45050 },
          { memberId: RAVI, amount: 34950 },
          { memberId: MEERA, amount: 20000 },
        ],
      },
      createdAt: 5000,
    });
  });

  it("works out exactly those Shares", () => {
    const [saved] = groupIn(
      recorded(exactDinner(typed("600", "", "  400.00 ")))
    ).expenses;
    if (!saved) throw new Error("no Expense");
    expect(sharesOf(saved)).toEqual([
      { memberId: ASHA, amount: 60000 },
      { memberId: MEERA, amount: 40000 },
    ]);
  });

  it("gives Members left blank no Share, the Payer too", () => {
    const [saved] = groupIn(
      recorded(exactDinner(typed(" ", "1000", "")))
    ).expenses;
    if (!saved) throw new Error("no Expense");
    expect(sharesOf(saved)).toEqual([{ memberId: RAVI, amount: 100000 }]);
  });

  it("refuses Shares that add up to less than the Amount, naming the difference", () => {
    expect(refusal(exactDinner(typed("400", "300", "200")))).toBe(
      "The Shares must add up to the Amount: ₹100.00 of the Amount is unassigned."
    );
    expect(refusal(exactDinner(typed("400", "300", "299.99")))).toBe(
      "The Shares must add up to the Amount: ₹0.01 of the Amount is unassigned."
    );
  });

  it("refuses Shares that add up to more than the Amount, naming the difference", () => {
    expect(refusal(exactDinner(typed("400", "300", "300.01")))).toBe(
      "The Shares must add up to the Amount: The Shares are ₹0.01 more than the Amount."
    );
  });

  it("refuses Shares far more than any Amount", () => {
    const huge = "90,000,000,000,000";
    expect(refusal(exactDinner(typed(huge, huge, "")))).toBe(
      "The Shares must add up to the Amount: The Shares are far more than the Amount."
    );
  });

  it.each([[[]], [typed("", " ", "")]])(
    "refuses an Exact Expense with no Shares at all: %j",
    (shares) => {
      expect(refusal(exactDinner(shares))).toBe("Enter at least one Share.");
    }
  );

  it.each([
    ["abc", "An Amount must be a number of rupees, such as ₹1,250.50."],
    ["1.005", "An Amount has at most two decimal places."],
    ["0", "An Amount must be more than zero."],
    ["-5", "An Amount must be more than zero."],
  ])("refuses the Share %j with the Amounts message", (share, reason) => {
    expect(refusal(exactDinner(typed("1000", share, "")))).toBe(
      `Ravi's Share: ${reason}`
    );
  });

  it("refuses a Share for a Member of another Group", () => {
    expect(refusal(exactDinner([{ memberId: KIRAN, amount: "1000" }]))).toBe(
      "Every Share must be for a Member of the Group."
    );
  });

  it("refuses two Shares for the same Member", () => {
    expect(
      refusal(
        exactDinner([
          { memberId: RAVI, amount: "500" },
          { memberId: RAVI, amount: "500" },
        ])
      )
    ).toBe("A Member can have only one Share.");
  });

  it("refuses a bad Amount or Payer before looking at the Shares", () => {
    expect(refusal(exactDinner(typed("1", "", ""), "0"))).toBe(
      "An Amount must be more than zero."
    );
    expect(
      refusal({ ...exactDinner(typed("1000", "", "")), payerId: KIRAN })
    ).toBe("The Payer must be a Member of the Group.");
  });
});

describe("Balances with Exact Expenses", () => {
  const groups = withExpenses([
    { amount: "1,000", kind: "exact", shares: typed("100", "", "900") },
    { amount: "300", payerId: RAVI },
    {
      amount: "0.07",
      payerId: MEERA,
      kind: "exact",
      shares: typed("0.03", "0.04", ""),
    },
  ]);

  it("counts each Exact Share as entered", () => {
    expect(balancesOf(groupIn(groups)).map((each) => each.amount)).toEqual([
      100000 - 10000 - 10000 - 3,
      30000 - 10000 - 4,
      -90000 - 10000 + 7,
    ]);
  });

  it("still add up to zero, and the Settle-up Plan settles everyone", () => {
    const group = groupIn(groups);
    const amounts = balancesOf(group).map((each) => each.amount);
    expect(amounts.reduce((sum, each) => sum + each, 0)).toBe(0);
    const plan = settleUpPlan(group);
    expect(plan.length).toBeGreaterThan(0);
    const after = new Map(balancesOf(group).map((b) => [b.memberId, b.amount]));
    for (const settlement of plan) {
      after.set(
        settlement.fromMemberId,
        (after.get(settlement.fromMemberId) ?? 0) + settlement.amount
      );
      after.set(
        settlement.toMemberId,
        (after.get(settlement.toMemberId) ?? 0) - settlement.amount
      );
    }
    expect([...after.values()]).toEqual([0, 0, 0]);
  });
});

describe("describeTypedUnassigned", () => {
  it.each([
    ["1,000", typed("", "", ""), "₹1,000.00 of the Amount is unassigned."],
    ["1,000", typed("450.50", "", ""), "₹549.50 of the Amount is unassigned."],
    ["1,000", typed("450.50", "549.50", ""), "All of the Amount is assigned."],
    [
      "1,000",
      typed("900", "100.01", ""),
      "The Shares are ₹0.01 more than the Amount.",
    ],
    [
      "1,000",
      typed("900", "abc", "-5"),
      "₹100.00 of the Amount is unassigned.",
    ],
    [
      "",
      typed("900", "", ""),
      "Enter the Amount to see how much is unassigned.",
    ],
    [
      "abc",
      typed("900", "", ""),
      "Enter the Amount to see how much is unassigned.",
    ],
  ])("for the Amount %j and Shares %j says %j", (amount, shares, words) => {
    expect(describeTypedUnassigned(amount, shares)).toBe(words);
  });
});
