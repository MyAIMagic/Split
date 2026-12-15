import { type FormEvent, useState } from "react";
import type { ExpenseEntry, Member } from "~/modules/groups";
import { PayerField, TextField } from "./ExpenseFields";
import { type SplitMethodKind, useSplitMethod } from "./SplitMethodFields";

/** Records an Equal or Exact Expense. */
export function ExpenseForm(props: {
  members: readonly Member[];
  onSubmit: (expense: ExpenseEntry) => boolean;
  /** The Split Method shown first; Equal unless given. */
  kind?: SplitMethodKind;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState("");
  const splitMethod = useSplitMethod(props.members, amount, props.kind);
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
        <PayerField
          members={props.members}
          payerId={payer}
          onChange={setPayerId}
        />
      </p>
      {splitMethod.fields}
      <button type="submit">Record Expense</button>
    </form>
  );
}
