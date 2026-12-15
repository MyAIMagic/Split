import {
  addExpense,
  addMember,
  type Deps,
  deleteExpense,
  deleteGroup,
  deleteSettlement,
  editExpense,
  type ExpenseEntry,
  type Groups,
  type GroupsChange,
  type NewSettlement,
  recordSettlement,
  recordSuggestedSettlement,
  removeMember,
  renameGroup,
  renameMember,
  type SuggestedSettlement,
} from "~/modules/groups";

/** The real clock and ID maker. Only the app shell reads them. */
export const deps: Deps = {
  now: () => Date.now(),
  newId: () => crypto.randomUUID(),
};

/** What the Group screen can change; each says whether the change was made. */
export type GroupHandlers = {
  onRenameGroup: (name: string) => boolean;
  onDeleteGroup: () => boolean;
  onRenameMember: (memberId: string, name: string) => boolean;
  onRemoveMember: (memberId: string) => boolean;
  onAddMember: (name: string) => boolean;
  onAddExpense: (expense: ExpenseEntry) => boolean;
  onEditExpense: (expenseId: string, expense: ExpenseEntry) => boolean;
  onDeleteExpense: (expenseId: string) => boolean;
  onRecordSuggested: (suggested: SuggestedSettlement) => boolean;
  onRecordSettlement: (settlement: Omit<NewSettlement, "groupId">) => boolean;
  onDeleteSettlement: (settlementId: string) => boolean;
};

/** The changes to one Group, each handed to `apply`. */
export function groupHandlers(
  groups: Groups,
  groupId: string,
  apply: (change: GroupsChange) => boolean
): GroupHandlers {
  return {
    onRenameGroup: (name) => apply(renameGroup(groups, groupId, name)),
    onDeleteGroup: () => apply(deleteGroup(groups, groupId)),
    onRenameMember: (memberId, name) =>
      apply(renameMember(groups, { groupId, memberId }, name)),
    onRemoveMember: (memberId) =>
      apply(removeMember(groups, { groupId, memberId })),
    onAddMember: (name) => apply(addMember(groups, { groupId, name }, deps)),
    onAddExpense: (expense) =>
      apply(addExpense(groups, { ...expense, groupId }, deps)),
    onEditExpense: (expenseId, expense) =>
      apply(editExpense(groups, { ...expense, groupId, expenseId })),
    onDeleteExpense: (expenseId) =>
      apply(deleteExpense(groups, { groupId, expenseId })),
    onRecordSuggested: (suggested) =>
      apply(recordSuggestedSettlement(groups, { ...suggested, groupId }, deps)),
    onRecordSettlement: (settlement) =>
      apply(recordSettlement(groups, { ...settlement, groupId }, deps)),
    onDeleteSettlement: (settlementId) =>
      apply(deleteSettlement(groups, groupId, settlementId)),
  };
}
