import type { Paise } from "./amount";

/** One person in a Group. */
export type Member = { id: string; name: string };

/** A set of Members who share Expenses. */
export type Group = {
  id: string;
  name: string;
  createdAt: number;
  members: readonly Member[];
  expenses: readonly Expense[];
  settlements: readonly Settlement[];
};

/**
 * How an Expense is divided, with what was entered for it (ADR 0003).
 * Equal: the chosen Members, in the order they are listed on the Expense.
 * Exact: each Member's Share in paise, in the order they are listed; a
 * Member with no Share is left out.
 */
export type SplitMethod =
  | { kind: "equal"; memberIds: readonly string[] }
  | { kind: "exact"; shares: readonly Share[] };

/**
 * One purchase recorded in a Group. It keeps its Split Method, never its
 * Shares: those are worked out by `sharesOf`.
 */
export type Expense = {
  id: string;
  description: string;
  amount: Paise;
  payerId: string;
  splitMethod: SplitMethod;
  createdAt: number;
};

/**
 * A recorded payment of an Amount from one Member to another in the same
 * Group. It is not an Expense (ADR 0004).
 */
export type Settlement = {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amount: Paise;
  createdAt: number;
};

/** The part of an Expense that one Member owes. */
export type Share = { memberId: string; amount: Paise };

/** What one Member has paid minus what they owe. */
export type Balance = { memberId: string; amount: Paise };

/** Every Group, in the order they were created. */
export type Groups = readonly Group[];

/** The clock and ID maker the caller passes in. */
export type Deps = { now: () => number; newId: () => string };

/** A refusal, with a reason the UI can show. */
export type Refusal = { ok: false; reason: string };

/** The new Groups, or a refusal with a reason the UI can show. */
export type GroupsChange = { ok: true; groups: Groups } | Refusal;
