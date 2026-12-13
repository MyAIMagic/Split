import { describe, expect, it, vi } from "vitest";
import { addMember, createGroup } from "../index";
import { fixedDeps, goaTrip, groupsOf, NOW } from "./fixtures";

describe("createGroup", () => {
  it("creates a Group with the name, an ID and the time from the caller", () => {
    const groups = groupsOf(createGroup([], "Goa trip", fixedDeps()));

    expect(groups).toEqual([
      { id: "id-1", name: "Goa trip", createdAt: NOW, members: [] },
    ]);
  });

  it("trims spaces around the name", () => {
    const groups = groupsOf(createGroup([], "  Goa trip  ", fixedDeps()));

    expect(groups[0].name).toBe("Goa trip");
  });

  it.each(["", "   "])("refuses the name %j with a reason", (name) => {
    expect(createGroup([], name, fixedDeps())).toEqual({
      ok: false,
      reason: "A Group needs a name.",
    });
  });

  it("adds the new Group after the others and leaves the old state alone", () => {
    const deps = fixedDeps();
    const before = Object.freeze(groupsOf(createGroup([], "Goa trip", deps)));

    const after = groupsOf(createGroup(before, "Flat 4B", deps));

    expect(after.map((group) => group.name)).toEqual(["Goa trip", "Flat 4B"]);
    expect(before).toHaveLength(1);
  });
});

describe("addMember", () => {
  it("adds Members with an ID and the time from the caller, in the order added", () => {
    const [group] = goaTrip();

    expect(group.members).toEqual([
      { id: "id-2", name: "Asha", addedAt: NOW },
      { id: "id-3", name: "Ravi", addedAt: NOW },
      { id: "id-4", name: "Meera", addedAt: NOW },
    ]);
  });

  it("trims spaces around the name", () => {
    const deps = fixedDeps();
    const groups = groupsOf(createGroup([], "Goa trip", deps));

    const after = groupsOf(
      addMember(groups, { groupId: groups[0].id, name: "  Asha " }, deps)
    );

    expect(after[0].members[0].name).toBe("Asha");
  });

  it.each(["", "  "])("refuses the name %j with a reason", (name) => {
    const groups = goaTrip();

    expect(
      addMember(groups, { groupId: groups[0].id, name }, fixedDeps())
    ).toEqual({ ok: false, reason: "A Member needs a name." });
  });

  it("refuses a Group that does not exist", () => {
    expect(
      addMember(
        goaTrip(),
        { groupId: "no-such-group", name: "Asha" },
        fixedDeps()
      )
    ).toEqual({ ok: false, reason: "That Group no longer exists." });
  });

  it("leaves every other Group unchanged", () => {
    const deps = fixedDeps();
    const goa = goaTrip(deps);
    const groups = groupsOf(createGroup(goa, "Flat 4B", deps));
    const [goaGroup, flat] = groups;

    const after = groupsOf(
      addMember(groups, { groupId: flat.id, name: "Asha" }, deps)
    );

    expect(after[0]).toBe(goaGroup);
    expect(after[1].members.map((member) => member.name)).toEqual(["Asha"]);
  });

  it("makes the same name in two Groups two separate Members", () => {
    const deps = fixedDeps();
    let groups = groupsOf(createGroup([], "Goa trip", deps));
    groups = groupsOf(createGroup(groups, "Flat 4B", deps));
    for (const group of [...groups]) {
      groups = groupsOf(
        addMember(groups, { groupId: group.id, name: "Asha" }, deps)
      );
    }

    const [goaAsha, flatAsha] = groups.map((group) => group.members[0]);

    expect(goaAsha.name).toBe(flatAsha.name);
    expect(goaAsha.id).not.toBe(flatAsha.id);
  });

  it("leaves the old state alone", () => {
    const groups = goaTrip();
    const membersBefore = groups[0].members;

    addMember(groups, { groupId: groups[0].id, name: "Kiran" }, fixedDeps());

    expect(groups[0].members).toBe(membersBefore);
    expect(membersBefore).toHaveLength(3);
  });
});

describe("purity", () => {
  it("never reads the clock or makes IDs itself", () => {
    const dateNow = vi.spyOn(Date, "now");
    const randomUUID = vi.spyOn(crypto, "randomUUID");

    goaTrip();

    expect(dateNow).not.toHaveBeenCalled();
    expect(randomUUID).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
