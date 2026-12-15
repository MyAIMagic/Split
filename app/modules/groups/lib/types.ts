/** One person in a Group. */
export type Member = { id: string; name: string };

/** A set of Members who share Expenses. */
export type Group = {
  id: string;
  name: string;
  createdAt: number;
  members: readonly Member[];
};

/** Every Group, in the order they were created. */
export type Groups = readonly Group[];

/** The clock and ID maker the caller passes in. */
export type Deps = { now: () => number; newId: () => string };

/** A refusal, with a reason the UI can show. */
export type Refusal = { ok: false; reason: string };

/** The new Groups, or a refusal with a reason the UI can show. */
export type GroupsChange = { ok: true; groups: Groups } | Refusal;
