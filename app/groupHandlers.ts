import {
  addExpense,
  addMember,
  type Deps,
  deleteSettlement,
  type Groups,
  type GroupsChange,
  type NewExpense,
  type NewSettlement,
  recordSettlement,
  recordSuggestedSettlement,
  type SuggestedSettlement,
} from "~/modules/groups";

/** The real clock and ID maker. Only the app shell reads them. */
export const deps: Deps = {
  now: () => Date.now(),
  newId: () => crypto.randomUUID(),
};

/** What the Group screen can change; each says whether the change was made. */
export type GroupHandlers = {
  onAddMember: (name: string) => boolean;
  onAddExpense: (expense: Omit<NewExpense, "groupId">) => boolean;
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
    onAddMember: (name) => apply(addMember(groups, { groupId, name }, deps)),
    onAddExpense: (expense) =>
      apply(addExpense(groups, { ...expense, groupId }, deps)),
    onRecordSuggested: (suggested) =>
      apply(recordSuggestedSettlement(groups, { ...suggested, groupId }, deps)),
    onRecordSettlement: (settlement) =>
      apply(recordSettlement(groups, { ...settlement, groupId }, deps)),
    onDeleteSettlement: (settlementId) =>
      apply(deleteSettlement(groups, groupId, settlementId)),
  };
}
