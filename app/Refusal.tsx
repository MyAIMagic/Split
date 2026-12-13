/** The reason the last change was refused, if there is one. */
export function Refusal(props: { reason: string | null }) {
  return props.reason ? <p role="alert">{props.reason}</p> : null;
}
