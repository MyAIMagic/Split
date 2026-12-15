import type { Group } from "~/modules/groups";
import { ConfirmDelete } from "./ConfirmDelete";
import { ExpenseForm } from "./ExpenseForm";
import { ExpensesAndBalances } from "./ExpensesAndBalances";
import type { GroupHandlers } from "./groupHandlers";
import { Members } from "./Members";
import { Refusal } from "./Refusal";
import { RenameForm } from "./RenameForm";
import { SettleUpPlan } from "./SettleUpPlan";
import { Settlements } from "./Settlements";

export function GroupScreen(
  props: GroupHandlers & {
    group: Group;
    refusal: string | null;
    onBack: () => void;
  }
) {
  return (
    <section>
      <button type="button" onClick={props.onBack}>
        All Groups
      </button>
      <GroupName
        name={props.group.name}
        onRename={props.onRenameGroup}
        onDelete={props.onDeleteGroup}
      />
      <Members
        members={props.group.members}
        onAdd={props.onAddMember}
        onRename={props.onRenameMember}
        onRemove={props.onRemoveMember}
      />
      {props.group.members.length > 0 && (
        <>
          <ExpensesAndBalances group={props.group} />
          <SettleUpPlan
            group={props.group}
            onRecord={props.onRecordSuggested}
          />
          <ExpenseForm
            members={props.group.members}
            onSubmit={props.onAddExpense}
          />
          <Settlements
            group={props.group}
            onRecord={props.onRecordSettlement}
            onDelete={props.onDeleteSettlement}
          />
        </>
      )}
      <Refusal reason={props.refusal} />
    </section>
  );
}

/** The Group's name, with Rename, and a Delete that asks to confirm first. */
function GroupName(props: {
  name: string;
  onRename: (name: string) => boolean;
  onDelete: () => boolean;
}) {
  return (
    <>
      <h2>{props.name}</h2>
      <p>
        <RenameForm
          label="New Group name"
          name={props.name}
          onRename={props.onRename}
        />{" "}
        <ConfirmDelete
          question={`Delete the Group "${props.name}" and everything recorded in it?`}
          onDelete={props.onDelete}
        />
      </p>
    </>
  );
}
