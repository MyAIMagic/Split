import { useState } from "react";
import {
  addExpense,
  addMember,
  createGroup,
  type Deps,
  deleteExpense,
  editExpense,
  findGroup,
  type Groups,
  type GroupsChange,
} from "~/modules/groups";
import type { ExpenseChanges } from "./GroupExpenses";
import { GroupList } from "./GroupList";
import { GroupScreen } from "./GroupScreen";
import { Refusal } from "./Refusal";
import { type SavedDataStore, useSavedGroups } from "./useSavedGroups";

/** The real clock and ID maker. Only the app shell reads them. */
const deps: Deps = { now: () => Date.now(), newId: () => crypto.randomUUID() };

export function App(props: { store?: SavedDataStore }) {
  const { groups, changeGroups, loadRefusal } = useSavedGroups(props.store);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

  function applyChange(change: GroupsChange): boolean {
    if (!change.ok) {
      setRefusal(change.reason);
      return false;
    }
    changeGroups(change.groups);
    setRefusal(null);
    return true;
  }

  function openGroup(groupId: string | null) {
    setOpenGroupId(groupId);
    setRefusal(null);
  }

  const shownGroup =
    openGroupId === null ? undefined : findGroup(groups, openGroupId);

  return (
    <main>
      <h1>Split</h1>
      <Refusal reason={loadRefusal} />
      {shownGroup ? (
        <GroupScreen
          group={shownGroup}
          refusal={refusal}
          onAddMember={(name) =>
            applyChange(
              addMember(groups, { groupId: shownGroup.id, name }, deps)
            )
          }
          {...expenseChanges(groups, shownGroup.id, applyChange)}
          onBack={() => openGroup(null)}
        />
      ) : (
        <GroupList
          groups={groups}
          refusal={refusal}
          onCreate={(name) => applyChange(createGroup(groups, name, deps))}
          onOpen={openGroup}
        />
      )}
    </main>
  );
}

/** Add, edit and delete the Expenses of one Group, applying each change. */
function expenseChanges(
  groups: Groups,
  groupId: string,
  applyChange: (change: GroupsChange) => boolean
): ExpenseChanges {
  return {
    onAddExpense: (expense) =>
      applyChange(addExpense(groups, { ...expense, groupId }, deps)),
    onEditExpense: (expenseId, expense) =>
      applyChange(editExpense(groups, { ...expense, groupId, expenseId })),
    onDeleteExpense: (expenseId) =>
      applyChange(deleteExpense(groups, { groupId, expenseId })),
  };
}
