import { useState } from "react";
import { createGroup, findGroup, type GroupsChange } from "~/modules/groups";
import { deps, groupHandlers } from "./groupHandlers";
import { GroupList } from "./GroupList";
import { GroupScreen } from "./GroupScreen";
import { Refusal } from "./Refusal";
import { type SavedDataStore, useSavedGroups } from "./useSavedGroups";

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
          {...groupHandlers(groups, shownGroup.id, applyChange)}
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
