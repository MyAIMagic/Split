import type { Group, Outcome } from "~/modules/groups";
import { NameForm } from "./NameForm";

type Props = {
  group: Group;
  onAddMember: (name: string) => Outcome;
  onBack: () => void;
};

export function GroupScreen({ group, onAddMember, onBack }: Props) {
  return (
    <section>
      <button type="button" onClick={onBack}>
        All Groups
      </button>
      <h2>{group.name}</h2>
      <h3>Members</h3>
      {group.members.length === 0 ? (
        <p>No Members yet.</p>
      ) : (
        <ul>
          {group.members.map((member) => (
            <li key={member.id}>{member.name}</li>
          ))}
        </ul>
      )}
      <NameForm
        label="Member name"
        submitLabel="Add Member"
        onSubmit={onAddMember}
      />
    </section>
  );
}
