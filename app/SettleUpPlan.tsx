import { describeSettlement, type Group, settleUpPlan } from "~/modules/groups";

/** The suggested Settlements that would leave every Member Settled. */
export function SettleUpPlan(props: { group: Group }) {
  const names = new Map(
    props.group.members.map((member) => [member.id, member.name])
  );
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
                names.get(settlement.fromMemberId) ?? "",
                names.get(settlement.toMemberId) ?? "",
                settlement.amount
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
