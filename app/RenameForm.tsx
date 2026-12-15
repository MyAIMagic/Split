import { type FormEvent, useState } from "react";

/**
 * A Rename button that opens a field holding the current name, and hands the
 * typed name to `onRename`. It closes once the name is changed.
 */
export function RenameForm(props: {
  label: string;
  name: string;
  onRename: (name: string) => boolean;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  if (typed === null) {
    return (
      <button type="button" onClick={() => setTyped(props.name)}>
        Rename
      </button>
    );
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (props.onRename(typed ?? "")) setTyped(null);
  }
  return (
    <form onSubmit={submit} style={{ display: "inline" }}>
      <label>
        {props.label}{" "}
        <input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>{" "}
      <button type="submit">Save name</button>{" "}
      <button type="button" onClick={() => setTyped(null)}>
        Cancel
      </button>
    </form>
  );
}
