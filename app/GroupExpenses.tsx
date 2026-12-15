import { useState } from "react";
import type { Group } from "~/modules/groups";
import { ExpenseDetails } from "./ExpenseDetails";
import { ExpenseForm } from "./ExpenseForm";
import { ExpensesAndBalances } from "./ExpensesAndBalances";
import type { GroupHandlers } from "./groupHandlers";
import { SettleUpPlan } from "./SettleUpPlan";

/** How the Group screen changes the Group's Expenses, and records a suggested Settlement. */
type ExpenseChanges = Pick<
  GroupHandlers,
  "onAddExpense" | "onEditExpense" | "onDeleteExpense" | "onRecordSuggested"
>;

/**
 * The Group's Expenses, one of them open to see, edit or delete; its
 * Balances and Settle-up Plan; and the form to record an Expense.
 */
export function GroupExpenses(props: { group: Group } & ExpenseChanges) {
  const [openExpenseId, setOpenExpenseId] = useState<string | null>(null);
  const openExpense = props.group.expenses.find(
    (expense) => expense.id === openExpenseId
  );
  return (
    <>
      <ExpensesAndBalances
        group={props.group}
        openExpenseId={openExpenseId}
        onOpen={setOpenExpenseId}
        onClose={() => setOpenExpenseId(null)}
        details={
          openExpense && (
            <ExpenseDetails
              key={openExpense.id}
              group={props.group}
              expense={openExpense}
              onEdit={(entry) => props.onEditExpense(openExpense.id, entry)}
              onDelete={() => {
                if (props.onDeleteExpense(openExpense.id)) {
                  setOpenExpenseId(null);
                }
              }}
            />
          )
        }
      />
      <SettleUpPlan group={props.group} onRecord={props.onRecordSuggested} />
      <ExpenseForm
        members={props.group.members}
        heading="Record an Expense"
        button="Record Expense"
        onSubmit={props.onAddExpense}
      />
    </>
  );
}
