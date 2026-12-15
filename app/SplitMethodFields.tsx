import { type ReactNode, useState } from "react";
import {
  describeTypedUnassigned,
  type Member,
  type SplitEntry,
  type SplitMethod,
} from "~/modules/groups";
import { ChosenMembers } from "./ExpenseFields";

type SplitMethodKind = SplitMethod["kind"];

/** Each Split Method's name, in the order the form offers them. */
export const SPLIT_METHOD_NAMES: Readonly<Record<SplitMethodKind, string>> = {
  equal: "Equal",
  exact: "Exact",
};

/** Chooses the Split Method of an Expense. */
export function SplitMethodChoice(props: {
  kind: SplitMethodKind;
  onChange: (kind: SplitMethodKind) => void;
}) {
  const choices = Object.entries(SPLIT_METHOD_NAMES) as [
    SplitMethodKind,
    string,
  ][];
  return (
    <fieldset>
      <legend>Split Method</legend>
      {choices.map(([kind, label]) => (
        <label key={kind}>
          <input
            type="radio"
            name="split-method"
            checked={props.kind === kind}
            onChange={() => props.onChange(kind)}
          />{" "}
          {label}{" "}
        </label>
      ))}
    </fieldset>
  );
}

/**
 * A rupee Share for each Member, blank for no Share, and how much of the
 * Amount is still unassigned.
 */
export function ExactShares(props: {
  members: readonly Member[];
  amount: string;
  shares: Readonly<Record<string, string>>;
  onChange: (shares: Readonly<Record<string, string>>) => void;
}) {
  const typed = props.members.map((member) => ({
    memberId: member.id,
    amount: props.shares[member.id] ?? "",
  }));
  return (
    <fieldset>
      <legend>Exact Shares (₹), blank for no Share</legend>
      {props.members.map((member) => (
        <label key={member.id}>
          {member.name}{" "}
          <input
            value={props.shares[member.id] ?? ""}
            onChange={(event) =>
              props.onChange({
                ...props.shares,
                [member.id]: event.target.value,
              })
            }
          />{" "}
        </label>
      ))}
      <p>{describeTypedUnassigned(props.amount, typed)}</p>
    </fieldset>
  );
}

/**
 * The Split Method part of the Expense form: its state, its fields, and what
 * was entered. Equal (the default) chooses every Member until unticked,
 * including a Member added after the form first showed. Exact gives each
 * Member a typed Share, blank for no Share.
 */
export function useSplitMethod(
  members: readonly Member[],
  amount: string
): { entry: SplitEntry; reset: () => void; fields: ReactNode } {
  const [kind, setKind] = useState<SplitMethodKind>("equal");
  const [unchosen, setUnchosen] = useState<ReadonlySet<string>>(new Set());
  const [shares, setShares] = useState<Readonly<Record<string, string>>>({});
  const memberIds = members.map((member) => member.id);
  const entry: SplitEntry =
    kind === "exact"
      ? {
          kind,
          shares: memberIds.map((memberId) => ({
            memberId,
            amount: shares[memberId] ?? "",
          })),
        }
      : { memberIds: memberIds.filter((memberId) => !unchosen.has(memberId)) };
  const fields = (
    <>
      <SplitMethodChoice kind={kind} onChange={setKind} />
      {kind === "exact" ? (
        <ExactShares
          members={members}
          amount={amount}
          shares={shares}
          onChange={setShares}
        />
      ) : (
        <ChosenMembers
          members={members}
          unchosen={unchosen}
          onChange={setUnchosen}
        />
      )}
    </>
  );
  function reset() {
    setUnchosen(new Set());
    setShares({});
  }
  return { entry, reset, fields };
}
