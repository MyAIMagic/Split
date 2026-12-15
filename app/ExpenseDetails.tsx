import { useState } from "react";
import {
  type Expense,
  type ExpenseEntry,
  entryOf,
  formatAmount,
  type Group,
  memberName,
  sharesOf,
} from "~/modules/groups";
import { ExpenseForm } from "./ExpenseForm";

/** Each Member's Share of an Expense, in rupees. */
export function ExpenseShares(props: { group: Group; expense: Expense }) {
  return (
    <ul aria-label="Shares">
      {sharesOf(props.expense).map((share) => (
        <li key={share.memberId}>
          {memberName(props.group, share.memberId)}'s Share:{" "}
          {formatAmount(share.amount)}
        </li>
      ))}
    </ul>
  );
}

/** Asks before an Expense is deleted. */
export function DeleteConfirmation(props: {
  expense: Expense;
  onDelete: () => void;
  onCancel: () => void;
}) {
  return (
    <p role="alertdialog" aria-label="Delete this Expense?">
      Delete “{props.expense.description}”? It will no longer count.{" "}
      <button type="button" onClick={props.onDelete}>
        Delete Expense
      </button>{" "}
      <button type="button" onClick={props.onCancel}>
        Keep it
      </button>
    </p>
  );
}

/**
 * An opened Expense: its Shares, then editing it (from exactly what was
 * entered) or deleting it after confirming.
 */
export function ExpenseDetails(props: {
  group: Group;
  expense: Expense;
  onEdit: (expense: ExpenseEntry) => boolean;
  onDelete: () => void;
}) {
  const [step, setStep] = useState<"shares" | "edit" | "delete">("shares");
  if (step === "edit") {
    return (
      <ExpenseForm
        members={props.group.members}
        entered={entryOf(props.expense)}
        heading="Edit the Expense"
        button="Save Expense"
        onSubmit={(entry) => {
          const saved = props.onEdit(entry);
          if (saved) setStep("shares");
          return saved;
        }}
        onCancel={() => setStep("shares")}
      />
    );
  }
  return (
    <>
      <ExpenseShares group={props.group} expense={props.expense} />
      {step === "delete" ? (
        <DeleteConfirmation
          expense={props.expense}
          onDelete={props.onDelete}
          onCancel={() => setStep("shares")}
        />
      ) : (
        <p>
          <button type="button" onClick={() => setStep("edit")}>
            Edit
          </button>{" "}
          <button type="button" onClick={() => setStep("delete")}>
            Delete
          </button>
        </p>
      )}
    </>
  );
}
