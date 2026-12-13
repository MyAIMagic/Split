import type { Groups } from "~/modules/groups";
import { NameForm } from "./NameForm";
import { Refusal } from "./Refusal";

export function GroupList(props: {
  groups: Groups;
  refusal: string | null;
  onCreate: (name: string) => boolean;
  onOpen: (groupId: string) => void;
}) {
  return (
    <section>
      <h2>Groups</h2>
      {props.groups.length === 0 ? (
        <p>No Groups yet.</p>
      ) : (
        <ul>
          {props.groups.map((group) => (
            <li key={group.id}>
              <button type="button" onClick={() => props.onOpen(group.id)}>
                {group.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <NameForm
        label="Group name"
        button="Create Group"
        onSubmit={props.onCreate}
      />
      <Refusal reason={props.refusal} />
    </section>
  );
}
