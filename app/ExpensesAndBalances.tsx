import type { ReactNode } from "react";
import {
  balancesOf,
  describeBalance,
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
  onOpen: (expenseId: string | null) => void;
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
            <li key={expense.id}>
              {expense.description}: {formatAmount(expense.amount)}, Payer{" "}
              {memberName(props.group, expense.payerId)}, Split Method{" "}
              {SPLIT_METHOD_NAMES[expense.splitMethod.kind]}{" "}
              {expense.id === props.openExpenseId ? (
                <>
                  <button type="button" onClick={() => props.onOpen(null)}>
                    Close
                  </button>
                  {props.details}
                </>
              ) : (
                <button type="button" onClick={() => props.onOpen(expense.id)}>
                  Open
                </button>
              )}
            </li>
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
