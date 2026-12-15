import {
  describeSettlement,
  type Group,
  memberName,
  settleUpPlan,
} from "~/modules/groups";

/** The suggested Settlements that would leave every Member Settled. */
export function SettleUpPlan(props: { group: Group }) {
  const plan = settleUpPlan(props.group);
  return (
    <>
      <h3>Settle-up Plan</h3>
      {plan.length === 0 ? (
        <p>Every Member is settled, so the Settle-up Plan is empty.</p>
      ) : (
        <ul>
          {plan.map((settlement) => (
            <li key={`${settlement.fromMemberId}-${settlement.toMemberId}`}>
              {describeSettlement(
                memberName(props.group, settlement.fromMemberId),
                memberName(props.group, settlement.toMemberId),
                settlement.amount
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
