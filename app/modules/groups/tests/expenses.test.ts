import { describe, expect, it } from "vitest";
import { addExpense, type Groups, type NewExpense, sharesOf } from "../index";
import {
  ASHA,
  fixedDeps,
  goaTrip,
  groupIn,
  KIRAN,
  MEERA,
  RAVI,
} from "./fixtures";

/** What a test changes in an Equal Expense. */
type Change = Partial<Extract<NewExpense, { memberIds: unknown }>>;

const dinner: Change & NewExpense = {
  groupId: "id-1",
  description: "Dinner",
  amount: "₹100",
  payerId: ASHA,
  memberIds: [ASHA, RAVI, MEERA],
};

function added(groups: Groups, expense: Change = {}) {
  const change = addExpense(groups, { ...dinner, ...expense }, fixedDeps(5000));
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

function onlyExpense(expense: Change = {}) {
  const [saved] = groupIn(added(goaTrip(), expense)).expenses;
  if (!saved) throw new Error("no Expense");
  return saved;
}

function shareAmounts(expense: Change): number[] {
  return sharesOf(onlyExpense(expense)).map((share) => share.amount);
}

describe("addExpense", () => {
  it("saves the Equal Split Method and the chosen Members, not the Shares", () => {
    expect(onlyExpense({ description: "  Dinner " })).toEqual({
      id: "id-1",
      description: "Dinner",
      amount: 10000,
      payerId: ASHA,
      splitMethod: { kind: "equal", memberIds: [ASHA, RAVI, MEERA] },
      createdAt: 5000,
    });
  });

  it("leaves every other Group unchanged", () => {
    const before = goaTrip();
    const after = added(before);
    expect(after[1]).toBe(before[1]);
    expect(groupIn(before).expenses).toEqual([]);
  });

  it("keeps the Expenses already there", () => {
    const twice = added(added(goaTrip()), { description: "Taxi" });
    expect(groupIn(twice).expenses.map((each) => each.description)).toEqual([
      "Dinner",
      "Taxi",
    ]);
  });

  it("lets the Payer have no Share", () => {
    expect(sharesOf(onlyExpense({ memberIds: [RAVI, MEERA] }))).toEqual([
      { memberId: RAVI, amount: 5000 },
      { memberId: MEERA, amount: 5000 },
    ]);
  });

  it("chooses a Member only once", () => {
    expect(onlyExpense({ memberIds: [RAVI, RAVI] }).splitMethod).toEqual({
      kind: "equal",
      memberIds: [RAVI],
    });
  });

  it.each([
    [{ groupId: "id-9" }, "That Group does not exist."],
    [{ description: " " }, "An Expense needs a description."],
    [{ memberIds: [] }, "Choose at least one Member to share it."],
    [{ payerId: KIRAN }, "The Payer must be a Member of the Group."],
    [{ payerId: "id-99" }, "The Payer must be a Member of the Group."],
    [
      { memberIds: [ASHA, KIRAN] },
      "Every chosen Member must be a Member of the Group.",
    ],
  ])("refuses %j with a reason", (expense, reason) => {
    expect(
      addExpense(goaTrip(), { ...dinner, ...expense }, fixedDeps())
    ).toEqual({ ok: false, reason });
  });

  it.each([
    ["", "Enter an Amount."],
    ["abc", "An Amount must be a number of rupees, such as ₹1,250.50."],
    ["1.005", "An Amount has at most two decimal places."],
    ["0", "An Amount must be more than zero."],
    ["-5", "An Amount must be more than zero."],
  ])("refuses the Amount %j with the Amounts message", (amount, reason) => {
    expect(addExpense(goaTrip(), { ...dinner, amount }, fixedDeps())).toEqual({
      ok: false,
      reason,
    });
  });
});

describe("sharesOf an Equal Expense", () => {
  it("splits ₹100 among three as 3334 / 3333 / 3333, extra to the first", () => {
    expect(sharesOf(onlyExpense())).toEqual([
      { memberId: ASHA, amount: 3334 },
      { memberId: RAVI, amount: 3333 },
      { memberId: MEERA, amount: 3333 },
    ]);
  });

  it("gives the leftover to the Members listed first on the Expense", () => {
    expect(
      sharesOf(onlyExpense({ amount: "1.00", memberIds: [MEERA, RAVI, ASHA] }))
    ).toEqual([
      { memberId: MEERA, amount: 34 },
      { memberId: RAVI, amount: 33 },
      { memberId: ASHA, amount: 33 },
    ]);
    expect(shareAmounts({ amount: "0.05" })).toEqual([2, 2, 1]);
  });

  it("splits evenly with no leftover", () => {
    expect(shareAmounts({ amount: "₹99" })).toEqual([3300, 3300, 3300]);
  });

  it("gives one Member the whole Amount", () => {
    expect(shareAmounts({ amount: "0.01", memberIds: [RAVI] })).toEqual([1]);
  });

  it("always splits the same Expense the same way", () => {
    const expense = onlyExpense({ amount: "1,000.01" });
    const first = sharesOf(expense);
    for (let run = 0; run < 5; run += 1) {
      expect(sharesOf(expense)).toEqual(first);
    }
    expect(sharesOf(onlyExpense({ amount: "1,000.01" }))).toEqual(first);
  });

  it("gives Shares that add up to the Amount and differ by at most a paisa", () => {
    for (let paise = 1; paise <= 301; paise += 1) {
      for (const memberIds of [[ASHA], [ASHA, RAVI], [ASHA, RAVI, MEERA]]) {
        const amounts = shareAmounts({
          amount: (paise / 100).toFixed(2),
          memberIds,
        });
        expect(amounts.reduce((sum, each) => sum + each, 0)).toBe(paise);
        expect(Math.max(...amounts) - Math.min(...amounts)).toBeLessThanOrEqual(
          1
        );
      }
    }
  });
});
