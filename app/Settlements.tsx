import { type FormEvent, useState } from "react";
import {
  describeRecordedSettlement,
  type Group,
  memberName,
  type NewSettlement,
  type Settlement,
  settlementsNewestFirst,
} from "~/modules/groups";
import { MemberField, TextField } from "./ExpenseFields";

/**
 * The Group's Settlements newest first, apart from its Expenses, and a form to
 * record one by hand. Deleting one asks to confirm first.
 */
export function Settlements(props: {
  group: Group;
  onRecord: (settlement: Omit<NewSettlement, "groupId">) => boolean;
  onDelete: (settlementId: string) => boolean;
}) {
  const settlements = settlementsNewestFirst(props.group);
  return (
    <>
      <h3>Settlements</h3>
      {settlements.length === 0 ? (
        <p>No Settlements yet.</p>
      ) : (
        <ul>
          {settlements.map((settlement) => (
            <SettlementItem
              key={settlement.id}
              group={props.group}
              settlement={settlement}
              onDelete={props.onDelete}
            />
          ))}
        </ul>
      )}
      <SettlementForm group={props.group} onSubmit={props.onRecord} />
    </>
  );
}

/** One recorded Settlement, and a Delete that asks to confirm first. */
function SettlementItem(props: {
  group: Group;
  settlement: Settlement;
  onDelete: (settlementId: string) => boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const { settlement } = props;
  return (
    <li>
      {describeRecordedSettlement(
        memberName(props.group, settlement.fromMemberId),
        memberName(props.group, settlement.toMemberId),
        settlement.amount
      )}{" "}
      {confirming ? (
        <>
          Delete this Settlement?{" "}
          <button
            type="button"
            onClick={() => {
              if (props.onDelete(settlement.id)) setConfirming(false);
            }}
          >
            Yes, delete
          </button>{" "}
          <button type="button" onClick={() => setConfirming(false)}>
            Keep
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)}>
          Delete
        </button>
      )}
    </li>
  );
}

/** Records a Settlement by hand: any two Members, any Amount. */
function SettlementForm(props: {
  group: Group;
  onSubmit: (settlement: Omit<NewSettlement, "groupId">) => boolean;
}) {
  const members = props.group.members;
  const [fromMemberId, setFromMemberId] = useState("");
  const [toMemberId, setToMemberId] = useState("");
  const [amount, setAmount] = useState("");
  const from = fromMemberId || members[0]?.id || "";
  const to = toMemberId || members[1]?.id || members[0]?.id || "";

  function submit(event: FormEvent) {
    event.preventDefault();
    if (props.onSubmit({ fromMemberId: from, toMemberId: to, amount })) {
      setAmount("");
    }
  }

  return (
    <form onSubmit={submit}>
      <h4>Record a Settlement</h4>
      <p>
        <MemberField
          label="From"
          members={members}
          memberId={from}
          onChange={setFromMemberId}
        />{" "}
        <MemberField
          label="To"
          members={members}
          memberId={to}
          onChange={setToMemberId}
        />{" "}
        <TextField label="Amount (₹)" value={amount} onChange={setAmount} />
      </p>
      <button type="submit">Record Settlement</button>
    </form>
  );
}
