import { useState } from "react";

/** A Delete button that asks `question` and deletes only on "Yes, delete". */
export function ConfirmDelete(props: {
  question: string;
  onDelete: () => boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    <>
      {props.question}{" "}
      <button
        type="button"
        onClick={() => {
          if (props.onDelete()) setConfirming(false);
        }}
      >
        Yes, delete
      </button>{" "}
      <button type="button" onClick={() => setConfirming(false)}>
        Keep
      </button>
    </>
  ) : (
    <button type="button" onClick={() => setConfirming(true)}>
      Delete
    </button>
  );
}
