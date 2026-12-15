import {
  balancesOf,
  describeBalance,
  expensesNewestFirst,
  formatAmount,
  type Group,
  spendingTotal,
} from "~/modules/groups";

const SPLIT_METHOD_NAMES = { equal: "Equal" } as const;

/** The Group's Expenses newest first, its spending total and its Balances. */
export function ExpensesAndBalances(props: { group: Group }) {
  const names = new Map(
    props.group.members.map((member) => [member.id, member.name])
  );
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
              {names.get(expense.payerId)}, Split Method{" "}
              {SPLIT_METHOD_NAMES[expense.splitMethod.kind]}
            </li>
          ))}
        </ul>
      )}
      <p>Spending total: {formatAmount(spendingTotal(props.group))}</p>
      <h3>Balances</h3>
      <ul>
        {balancesOf(props.group).map((balance) => (
          <li key={balance.memberId}>
            {describeBalance(names.get(balance.memberId) ?? "", balance.amount)}
          </li>
        ))}
      </ul>
    </>
  );
}
