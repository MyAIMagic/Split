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
 * The Settle-up Plan of a Group, worked out from its current Balances: the
 * Member who owes the most pays the Member who is owed the most, until every
 * Member is Settled. See docs/adr/0007.
 */
export function settleUpPlan(group: Group): SuggestedSettlement[] {
  const remaining = balancesOf(group);
  const [first] = remaining;
  if (first === undefined) return [];
  const most = (isMore: (a: Paise, b: Paise) => boolean) =>
    remaining.reduce(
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
