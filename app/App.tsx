import { useState } from "react";
import {
  addMember,
  createGroup,
  type Deps,
  type Groups,
  type Outcome,
} from "~/modules/groups";
import { GroupList } from "./GroupList";
import { GroupScreen } from "./GroupScreen";

/** The real clock and ID maker. Only the app shell reads them. */
const deps: Deps = { now: () => Date.now(), newId: () => crypto.randomUUID() };

export function App() {
  const [groups, setGroups] = useState<Groups>([]);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

  function apply(outcome: Outcome): boolean {
    if (!outcome.ok) {
      setRefusal(outcome.reason);
      return false;
    }
    setGroups(outcome.groups);
    setRefusal(null);
    return true;
  }

  function show(groupId: string | null) {
    setOpenGroupId(groupId);
    setRefusal(null);
  }

  const openGroup = groups.find((group) => group.id === openGroupId);

  return (
    <main>
      <h1>Split</h1>
      {openGroup ? (
        <GroupScreen
          group={openGroup}
          refusal={refusal}
          onAddMember={(name) =>
            apply(addMember(groups, { groupId: openGroup.id, name }, deps))
          }
          onBack={() => show(null)}
        />
      ) : (
        <GroupList
          groups={groups}
          refusal={refusal}
          onCreate={(name) => apply(createGroup(groups, name, deps))}
          onOpen={show}
        />
      )}
    </main>
  );
}
