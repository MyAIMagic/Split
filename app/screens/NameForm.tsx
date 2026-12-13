import { type FormEvent, useState } from "react";
import type { Outcome } from "~/modules/groups";

type Props = {
  label: string;
  submitLabel: string;
  /** Applies the name; a refusal is shown under the form. */
  onSubmit: (name: string) => Outcome;
};

export function NameForm({ label, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [reason, setReason] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const outcome = onSubmit(name);
    if (outcome.ok) {
      setName("");
      setReason(null);
    } else {
      setReason(outcome.reason);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        {label}{" "}
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>{" "}
      <button type="submit">{submitLabel}</button>
      {reason && <p role="alert">{reason}</p>}
    </form>
  );
}
