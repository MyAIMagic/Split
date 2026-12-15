import { field } from "./shape";

/**
 * Version 1 to 2: a Group gains its Settlements (ADR 0004). A version 1 Group
 * had none, so each starts with an empty list. What is not a Group is still
 * refused by the shape check: it has no id.
 */
export function addSettlements(older: Record<string, unknown>): unknown {
  const groups = field(older, "groups");
  return {
    version: 2,
    groups: Array.isArray(groups)
      ? groups.map((group: unknown) => ({ ...Object(group), settlements: [] }))
      : groups,
  };
}
