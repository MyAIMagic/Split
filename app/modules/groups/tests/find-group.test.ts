import { describe, expect, it } from "vitest";
import { createGroup, findGroup, memberName } from "../index";
import { ASHA, fixedDeps, goaTrip, groupIn, KIRAN, MEERA } from "./fixtures";

describe("findGroup", () => {
  const deps = fixedDeps();
  const goa = createGroup([], "Goa trip", deps);
  if (!goa.ok) throw new Error(goa.reason);
  const flat = createGroup(goa.groups, "Flat 4B", deps);
  if (!flat.ok) throw new Error(flat.reason);
  const groups = flat.groups;

  it("finds the Group with that id", () => {
    expect(findGroup(groups, "id-2")?.name).toBe("Flat 4B");
    expect(findGroup(groups, "id-1")?.name).toBe("Goa trip");
  });

  it("finds nothing for an id no Group has", () => {
    expect(findGroup(groups, "id-9")).toBeUndefined();
  });
});

describe("memberName", () => {
  const goa = groupIn(goaTrip());

  it("names the Member with that id", () => {
    expect(memberName(goa, ASHA)).toBe("Asha");
    expect(memberName(goa, MEERA)).toBe("Meera");
  });

  it("is empty for an id no Member of the Group has", () => {
    expect(memberName(goa, KIRAN)).toBe("");
  });
});
