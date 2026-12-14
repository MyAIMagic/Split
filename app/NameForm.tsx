import { type FormEvent, useState } from "react";

/** A one-field form that hands the typed name to `onSubmit`. */
export function NameForm(props: {
  label: string;
  button: string;
  onSubmit: (name: string) => boolean;
}) {
  const [name, setName] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (props.onSubmit(name)) setName("");
  }
  return (
    <form onSubmit={submit}>
      <label>
        {props.label}{" "}
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>{" "}
      <button type="submit">{props.button}</button>
    </form>
  );
}
