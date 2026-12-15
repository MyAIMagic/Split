import {
  describeSettlement,
  type Group,
  memberName,
  type SuggestedSettlement,
  settleUpPlan,
} from "~/modules/groups";

/**
 * The suggested Settlements that would leave every Member Settled, each
 * recorded in one tap.
 */
export function SettleUpPlan(props: {
  group: Group;
  onRecord: (suggested: SuggestedSettlement) => boolean;
}) {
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
              )}{" "}
              <button type="button" onClick={() => props.onRecord(settlement)}>
                Record Settlement
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
