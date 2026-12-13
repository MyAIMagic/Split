import { describe, expect, it } from "vitest";
import { addMember, createGroup, findGroup, type Groups } from "../index";
import { fixedDeps } from "./fixtures";

function twoGroups(deps = fixedDeps()): Groups {
  const goa = createGroup([], "Goa trip", deps);
  if (!goa.ok) throw new Error(goa.reason);
  const flat = createGroup(goa.groups, "Flat 4B", deps);
  if (!flat.ok) throw new Error(flat.reason);
  return flat.groups;
}

function namesIn(groups: Groups, groupId: string): string[] {
  return findGroup(groups, groupId)?.members.map((member) => member.name) ?? [];
}

describe("addMember", () => {
  it("adds Asha, Ravi and Meera to a Group in the order they were added", () => {
    const deps = fixedDeps();
    let groups = twoGroups();
    for (const name of ["Asha", "Ravi", "Meera"]) {
      const result = addMember(groups, { groupId: "id-1", name }, deps);
      if (!result.ok) throw new Error(result.reason);
      groups = result.groups;
    }
    expect(namesIn(groups, "id-1")).toEqual(["Asha", "Ravi", "Meera"]);
  });

  it("gives the Member a new id", () => {
    const deps = fixedDeps();
    deps.newId();
    deps.newId();
    const result = addMember(
      twoGroups(),
      { groupId: "id-1", name: "Asha" },
      deps
    );
    expect(result.ok && result.groups[0]?.members).toEqual([
      { id: "id-3", name: "Asha" },
    ]);
  });

  it("leaves every other Group unchanged", () => {
    const before = twoGroups();
    const result = addMember(
      before,
      { groupId: "id-1", name: "Asha" },
      fixedDeps()
    );
    expect(result.ok && result.groups[1]).toBe(before[1]);
    expect(namesIn(before, "id-1")).toEqual([]);
  });

  it("treats the same name in two Groups as two separate Members", () => {
    const deps = fixedDeps();
    const inGoa = addMember(
      twoGroups(deps),
      { groupId: "id-1", name: "Asha" },
      deps
    );
    if (!inGoa.ok) throw new Error(inGoa.reason);
    const inFlat = addMember(
      inGoa.groups,
      { groupId: "id-2", name: "Asha" },
      deps
    );
    if (!inFlat.ok) throw new Error(inFlat.reason);
    const [goa, flat] = inFlat.groups;
    expect(goa?.members).toEqual([{ id: "id-3", name: "Asha" }]);
    expect(flat?.members).toEqual([{ id: "id-4", name: "Asha" }]);
    expect(goa?.members[0]?.id).not.toBe(flat?.members[0]?.id);
  });

  it("trims spaces around the name", () => {
    const result = addMember(
      twoGroups(),
      { groupId: "id-1", name: "  Ravi " },
      fixedDeps()
    );
    expect(result.ok && namesIn(result.groups, "id-1")).toEqual(["Ravi"]);
  });

  it.each(["", "  "])("refuses the name %j with a reason", (name) => {
    expect(
      addMember(twoGroups(), { groupId: "id-1", name }, fixedDeps())
    ).toEqual({
      ok: false,
      reason: "A Member needs a name.",
    });
  });

  it("refuses a Group that does not exist", () => {
    expect(
      addMember(twoGroups(), { groupId: "id-9", name: "Meera" }, fixedDeps())
    ).toEqual({
      ok: false,
      reason: "That Group does not exist.",
    });
  });
});
