import { type FormEvent, useState } from "react";
import type { ExpenseEntry, Member } from "~/modules/groups";
import { MemberField, TextField } from "./FormFields";
import { useSplitMethod } from "./SplitMethodFields";

/** Records an Equal or Exact Expense. */
export function ExpenseForm(props: {
  members: readonly Member[];
  onSubmit: (expense: ExpenseEntry) => boolean;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState("");
  const splitMethod = useSplitMethod(props.members, amount);
  const payer = payerId || props.members[0]?.id || "";

  function submit(event: FormEvent) {
    event.preventDefault();
    const expense = { description, amount, payerId: payer };
    if (props.onSubmit({ ...expense, ...splitMethod.entry })) {
      setDescription("");
      setAmount("");
      splitMethod.reset();
    }
  }

  return (
    <form onSubmit={submit}>
      <h4>Record an Expense</h4>
      <p>
        <TextField
          label="Description"
          value={description}
          onChange={setDescription}
        />{" "}
        <TextField label="Amount (₹)" value={amount} onChange={setAmount} />{" "}
        <MemberField
          label="Payer"
          members={props.members}
          memberId={payer}
          onChange={setPayerId}
        />
      </p>
      {splitMethod.fields}
      <button type="submit">Record Expense</button>
    </form>
  );
}
