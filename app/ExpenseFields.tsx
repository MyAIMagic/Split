import type { Member } from "~/modules/groups";

export function TextField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      {props.label}{" "}
      <input
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
      />
    </label>
  );
}

/** Chooses one of the Group's Members: the Payer, or a Settlement's. */
export function MemberField(props: {
  label: string;
  members: readonly Member[];
  memberId: string;
  onChange: (memberId: string) => void;
}) {
  return (
    <label>
      {props.label}{" "}
      <select
        value={props.memberId}
        onChange={(event) => props.onChange(event.target.value)}
      >
        {props.members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** A tick for each Member; the unticked ones have no Share. */
export function ChosenMembers(props: {
  members: readonly Member[];
  unchosen: ReadonlySet<string>;
  onChange: (unchosen: ReadonlySet<string>) => void;
}) {
  function toggle(memberId: string) {
    const next = new Set(props.unchosen);
    if (!next.delete(memberId)) next.add(memberId);
    props.onChange(next);
  }
  return (
    <fieldset>
      <legend>Split Method: Equal, among</legend>
      {props.members.map((member) => (
        <label key={member.id}>
          <input
            type="checkbox"
            checked={!props.unchosen.has(member.id)}
            onChange={() => toggle(member.id)}
          />{" "}
          {member.name}{" "}
        </label>
      ))}
    </fieldset>
  );
}
