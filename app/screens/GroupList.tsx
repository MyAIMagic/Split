import type { Groups, Outcome } from "~/modules/groups";
import { NameForm } from "./NameForm";

type Props = {
  groups: Groups;
  onCreateGroup: (name: string) => Outcome;
  onOpenGroup: (groupId: string) => void;
};

export function GroupList({ groups, onCreateGroup, onOpenGroup }: Props) {
  return (
    <section>
      <h2>Groups</h2>
      {groups.length === 0 ? (
        <p>No Groups yet.</p>
      ) : (
        <ul>
          {groups.map((group) => (
            <li key={group.id}>
              <button type="button" onClick={() => onOpenGroup(group.id)}>
                {group.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <NameForm
        label="Group name"
        submitLabel="Create Group"
        onSubmit={onCreateGroup}
      />
    </section>
  );
}
