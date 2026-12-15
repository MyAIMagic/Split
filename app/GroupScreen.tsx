import type { Group, NewExpense } from "~/modules/groups";
import { ExpenseForm } from "./ExpenseForm";
import { ExpensesAndBalances } from "./ExpensesAndBalances";
import { NameForm } from "./NameForm";
import { Refusal } from "./Refusal";
import { SettleUpPlan } from "./SettleUpPlan";

export function GroupScreen(props: {
  group: Group;
  refusal: string | null;
  onAddMember: (name: string) => boolean;
  onAddExpense: (expense: Omit<NewExpense, "groupId">) => boolean;
  onBack: () => void;
}) {
  return (
    <section>
      <button type="button" onClick={props.onBack}>
        All Groups
      </button>
      <h2>{props.group.name}</h2>
      <h3>Members</h3>
      {props.group.members.length === 0 ? (
        <p>No Members yet.</p>
      ) : (
        <ol>
          {props.group.members.map((member) => (
            <li key={member.id}>{member.name}</li>
          ))}
        </ol>
      )}
      <NameForm
        label="Member name"
        button="Add Member"
        onSubmit={props.onAddMember}
      />
      {props.group.members.length > 0 && (
        <>
          <ExpensesAndBalances group={props.group} />
          <SettleUpPlan group={props.group} />
          <ExpenseForm
            members={props.group.members}
            onSubmit={props.onAddExpense}
          />
        </>
      )}
      <Refusal reason={props.refusal} />
    </section>
  );
}
