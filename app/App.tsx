import { useState } from "react";
import {
  addMember,
  createGroup,
  type Deps,
  type Groups,
  type Outcome,
} from "~/modules/groups";
import { GroupList } from "./screens/GroupList";
import { GroupScreen } from "./screens/GroupScreen";

/** The app shell is the one place that reads the clock and makes IDs. */
const browserDeps: Deps = {
  now: () => Date.now(),
  newId: () => crypto.randomUUID(),
};

type Props = {
  initialGroups?: Groups;
  initialGroupId?: string;
  deps?: Deps;
};

export function App({
  initialGroups = [],
  initialGroupId,
  deps = browserDeps,
}: Props) {
  // In memory only for now: saving comes with the saved-data module.
  const [groups, setGroups] = useState<Groups>(initialGroups);
  const [openGroupId, setOpenGroupId] = useState(initialGroupId);
  const openGroup = groups.find((group) => group.id === openGroupId);

  function apply(outcome: Outcome): Outcome {
    if (outcome.ok) setGroups(outcome.groups);
    return outcome;
  }

  return (
    <main>
      <h1>Split</h1>
      {openGroup ? (
        <GroupScreen
          group={openGroup}
          onAddMember={(name) =>
            apply(addMember(groups, { groupId: openGroup.id, name }, deps))
          }
          onBack={() => setOpenGroupId(undefined)}
        />
      ) : (
        <GroupList
          groups={groups}
          onCreateGroup={(name) => apply(createGroup(groups, name, deps))}
          onOpenGroup={setOpenGroupId}
        />
      )}
    </main>
  );
}
