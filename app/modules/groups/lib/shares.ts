import type { Expense, Share } from "./types";

/**
 * The Shares of an Expense, worked out from its Split Method (ADR 0003).
 *
 * Equal: each Share is the Amount divided by the number of chosen Members,
 * rounded down to whole paise. The leftover paise go one at a time to the
 * Shares that lost the most in rounding (ADR 0002). Every Equal Share loses
 * the same amount, so every one is a tie and the leftover goes to the Members
 * listed first on the Expense. The Shares add up exactly to the Amount.
 *
 * Exact: the Shares as entered, which add up exactly to the Amount.
 */
export function sharesOf(expense: Expense): Share[] {
  const { splitMethod } = expense;
  if (splitMethod.kind === "exact") {
    return splitMethod.shares.map((share) => ({ ...share }));
  }
  const { memberIds } = splitMethod;
  const each = Math.floor(expense.amount / memberIds.length);
  const leftover = expense.amount - each * memberIds.length;
  return memberIds.map((memberId, index) => ({
    memberId,
    amount: index < leftover ? each + 1 : each,
  }));
}
