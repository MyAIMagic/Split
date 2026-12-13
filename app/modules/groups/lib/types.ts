export type Member = {
  readonly id: string;
  readonly name: string;
  readonly addedAt: number;
};

export type Group = {
  readonly id: string;
  readonly name: string;
  readonly createdAt: number;
  /** In the order they were added. */
  readonly members: readonly Member[];
};

export type Groups = readonly Group[];

/** What an operation that creates a record needs from its caller. */
export type Deps = {
  readonly now: () => number;
  readonly newId: () => string;
};

/** The new state, or a refusal with a reason the UI can show. */
export type Outcome =
  | { readonly ok: true; readonly groups: Groups }
  | { readonly ok: false; readonly reason: string };
