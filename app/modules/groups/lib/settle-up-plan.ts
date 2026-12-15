import { formatAmount, type Paise } from "./amount";
import { balancesOf } from "./balances";
import type { Group } from "./types";

/** One Settlement the Settle-up Plan suggests: never saved. */
export type SuggestedSettlement = {
  fromMemberId: string;
  toMemberId: string;
  amount: Paise;
};

/**
 * The Settle-up Plan of a Group, worked out from its current Balances.
 * Repeatedly the Member who owes the most pays the Member who is owed the
 * most the smaller of the two amounts; ties go to the Member added first.
 * Each Settlement leaves at least one more Member Settled, so the plan has
 * at most Members − 1 Settlements. It is short, not always the shortest.
 */
export function settleUpPlan(group: Group): SuggestedSettlement[] {
  const left = balancesOf(group);
  const [first] = left;
  if (first === undefined) return [];
  const most = (isMore: (a: Paise, b: Paise) => boolean) =>
    left.reduce(
      (best, each) => (isMore(each.amount, best.amount) ? each : best),
      first
    );
  const plan: SuggestedSettlement[] = [];
  for (;;) {
    const from = most((a, b) => a < b);
    const to = most((a, b) => a > b);
    if (to.amount === 0) return plan;
    const amount = Math.min(-from.amount, to.amount);
    from.amount += amount;
    to.amount -= amount;
    plan.push({ fromMemberId: from.memberId, toMemberId: to.memberId, amount });
  }
}

/** A suggested Settlement in words: "Ravi pays Asha ₹200.00". */
export function describeSettlement(
  fromName: string,
  toName: string,
  amount: Paise
): string {
  return `${fromName} pays ${toName} ${formatAmount(amount)}`;
}
