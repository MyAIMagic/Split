import { type FormEvent, useState } from "react";
import type { Member, NewExpense } from "~/modules/groups";
import { ChosenMembers, MemberField, TextField } from "./ExpenseFields";

/**
 * Records an Equal Expense. Every Member is chosen until unticked, including
 * a Member added after the form first showed.
 */
export function ExpenseForm(props: {
  members: readonly Member[];
  onSubmit: (expense: Omit<NewExpense, "groupId">) => boolean;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState("");
  const [unchosen, setUnchosen] = useState<ReadonlySet<string>>(new Set());
  const payer = payerId || props.members[0]?.id || "";

  function submit(event: FormEvent) {
    event.preventDefault();
    const memberIds = props.members
      .map((member) => member.id)
      .filter((memberId) => !unchosen.has(memberId));
    if (props.onSubmit({ description, amount, payerId: payer, memberIds })) {
      setDescription("");
      setAmount("");
      setUnchosen(new Set());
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
      <ChosenMembers
        members={props.members}
        unchosen={unchosen}
        onChange={setUnchosen}
      />
      <button type="submit">Record Expense</button>
    </form>
  );
}
