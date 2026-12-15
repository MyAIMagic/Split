import type { ReactNode } from "react";
import {
  balancesOf,
  describeBalance,
  type Expense,
  expensesNewestFirst,
  formatAmount,
  type Group,
  memberName,
  spendingTotal,
} from "~/modules/groups";
import { SPLIT_METHOD_NAMES } from "./SplitMethodFields";

/**
 * The Group's Expenses newest first, its spending total and its Balances.
 * The open Expense shows `details` under it.
 */
export function ExpensesAndBalances(props: {
  group: Group;
  openExpenseId: string | null;
  onOpen: (expenseId: string) => void;
  onClose: () => void;
  details: ReactNode;
}) {
  const expenses = expensesNewestFirst(props.group);
  return (
    <>
      <h3>Expenses</h3>
      {expenses.length === 0 ? (
        <p>No Expenses yet.</p>
      ) : (
        <ul>
          {expenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              group={props.group}
              expense={expense}
              isOpen={expense.id === props.openExpenseId}
              onOpen={() => props.onOpen(expense.id)}
              onClose={props.onClose}
              details={props.details}
            />
          ))}
        </ul>
      )}
      <p>Spending total: {formatAmount(spendingTotal(props.group))}</p>
      <h3>Balances</h3>
      <ul>
        {balancesOf(props.group).map((balance) => (
          <li key={balance.memberId}>
            {describeBalance(
              memberName(props.group, balance.memberId),
              balance.amount
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** One Expense in the list, with `details` under it while it is open. */
function ExpenseItem(props: {
  group: Group;
  expense: Expense;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  details: ReactNode;
}) {
  const { expense } = props;
  return (
    <li>
      {expense.description}: {formatAmount(expense.amount)}, Payer{" "}
      {memberName(props.group, expense.payerId)}, Split Method{" "}
      {SPLIT_METHOD_NAMES[expense.splitMethod.kind]}{" "}
      {props.isOpen ? (
        <>
          <button type="button" onClick={props.onClose}>
            Close
          </button>
          {props.details}
        </>
      ) : (
        <button type="button" onClick={props.onOpen}>
          Open
        </button>
      )}
    </li>
  );
}
