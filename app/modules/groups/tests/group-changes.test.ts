import { describe, expect, it } from "vitest";
import { deleteGroup, renameGroup } from "../index";
import { goaTrip, withExpenses } from "./fixtures";

describe("renameGroup", () => {
  it("gives the Group a new name, trimmed, and keeps what was recorded", () => {
    const before = withExpenses([{}]);
    const result = renameGroup(before, "id-1", "  Goa trip 2026 ");
    if (!result.ok) throw new Error(result.reason);
    expect(result.groups[0]).toEqual({
      ...before[0],
      name: "Goa trip 2026",
    });
    expect(result.groups[1]).toBe(before[1]);
    expect(before[0]?.name).toBe("Goa trip");
  });

  it.each(["", "   "])("refuses the name %j with a reason", (name) => {
    expect(renameGroup(goaTrip(), "id-1", name)).toEqual({
      ok: false,
      reason: "A Group needs a name.",
    });
  });

  it("refuses a Group that does not exist", () => {
    expect(renameGroup(goaTrip(), "id-9", "Flat 5C")).toEqual({
      ok: false,
      reason: "That Group does not exist.",
    });
  });
});

describe("deleteGroup", () => {
  it("deletes the Group and leaves every other Group unchanged", () => {
    const before = withExpenses([{}]);
    const result = deleteGroup(before, "id-1");
    if (!result.ok) throw new Error(result.reason);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]).toBe(before[1]);
    expect(before).toHaveLength(2);
  });

  it("deletes the last Group, leaving none", () => {
    const first = deleteGroup(goaTrip(), "id-5");
    if (!first.ok) throw new Error(first.reason);
    expect(deleteGroup(first.groups, "id-1")).toEqual({ ok: true, groups: [] });
  });

  it("refuses a Group that does not exist", () => {
    expect(deleteGroup(goaTrip(), "id-9")).toEqual({
      ok: false,
      reason: "That Group does not exist.",
    });
  });
});
