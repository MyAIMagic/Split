import { type FormEvent, useState } from "react";
import type { ExpenseEntry, Member } from "~/modules/groups";
import { MemberField, TextField } from "./FormFields";
import { useSplitMethod } from "./SplitMethodFields";

/**
 * Records an Equal or Exact Expense or, given what was `entered` for one,
 * edits it starting from exactly that.
 */
export function ExpenseForm(props: {
  members: readonly Member[];
  entered?: ExpenseEntry;
  heading: string;
  button: string;
  onSubmit: (expense: ExpenseEntry) => boolean;
  onCancel?: () => void;
}) {
  const [description, setDescription] = useState(
    props.entered?.description ?? ""
  );
  const [amount, setAmount] = useState(props.entered?.amount ?? "");
  const [payerId, setPayerId] = useState(props.entered?.payerId ?? "");
  const splitMethod = useSplitMethod(props.members, amount, props.entered);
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
      <h4>{props.heading}</h4>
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
      <FormButtons button={props.button} onCancel={props.onCancel} />
    </form>
  );
}

/** The submit button and, when editing, a Cancel button. */
function FormButtons(props: { button: string; onCancel?: () => void }) {
  return (
    <>
      <button type="submit">{props.button}</button>
      {props.onCancel && (
        <>
          {" "}
          <button type="button" onClick={props.onCancel}>
            Cancel
          </button>
        </>
      )}
    </>
  );
}
