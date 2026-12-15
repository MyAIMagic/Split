import type { Member } from "~/modules/groups";
import { NameForm } from "./NameForm";
import { RenameForm } from "./RenameForm";

/**
 * The Group's Members in the order they were added, each with Rename and
 * Remove, and a form to add one.
 */
export function Members(props: {
  members: readonly Member[];
  onAdd: (name: string) => boolean;
  onRename: (memberId: string, name: string) => boolean;
  onRemove: (memberId: string) => boolean;
}) {
  return (
    <>
      <h3>Members</h3>
      {props.members.length === 0 ? (
        <p>No Members yet.</p>
      ) : (
        <ol>
          {props.members.map((member) => (
            <li key={member.id}>
              {member.name}{" "}
              <RenameForm
                label={`New name for ${member.name}`}
                name={member.name}
                onRename={(name) => props.onRename(member.id, name)}
              />{" "}
              <button type="button" onClick={() => props.onRemove(member.id)}>
                Remove
              </button>
            </li>
          ))}
        </ol>
      )}
      <NameForm
        label="Member name"
        button="Add Member"
        onSubmit={props.onAdd}
      />
    </>
  );
}
