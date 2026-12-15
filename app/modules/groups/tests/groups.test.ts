import { describe, expect, it } from "vitest";
import { createGroup } from "../index";
import { fixedDeps } from "./fixtures";

describe("createGroup", () => {
  it("adds a Group with the name, a new id, the time and nothing recorded", () => {
    const result = createGroup([], "Goa trip", fixedDeps());
    expect(result).toEqual({
      ok: true,
      groups: [
        {
          id: "id-1",
          name: "Goa trip",
          createdAt: 1000,
          members: [],
          expenses: [],
          settlements: [],
        },
      ],
    });
  });

  it.each(["", "   "])("refuses the name %j with a reason", (name) => {
    expect(createGroup([], name, fixedDeps())).toEqual({
      ok: false,
      reason: "A Group needs a name.",
    });
  });

  it("trims spaces around the name", () => {
    const result = createGroup([], "  Goa trip  ", fixedDeps());
    expect(result.ok && result.groups[0]?.name).toBe("Goa trip");
  });

  it("keeps the Groups already there, in order", () => {
    const deps = fixedDeps();
    const first = createGroup([], "Goa trip", deps);
    if (!first.ok) throw new Error(first.reason);
    const second = createGroup(first.groups, "Flat 4B", deps);
    expect(second.ok && second.groups.map((group) => group.name)).toEqual([
      "Goa trip",
      "Flat 4B",
    ]);
    expect(first.groups).toHaveLength(1);
  });
});
