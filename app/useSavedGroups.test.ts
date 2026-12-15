import { describe, expect, it } from "vitest";
import {
  addExpense,
  addMember,
  createGroup,
  type Groups,
  type GroupsChange,
} from "~/modules/groups";
import { NEWER_VERSION, saveGroups, UNREADABLE } from "~/modules/saved-data";
import {
  openSavedGroups,
  SAVED_DATA_KEY,
  type SavedDataStore,
} from "./useSavedGroups";

/** A store like `localStorage`, starting with `saved` under the key. */
function storeWith(saved: string | null) {
  const items = new Map<string, string>();
  if (saved !== null) items.set(SAVED_DATA_KEY, saved);
  const store: SavedDataStore & { items: Map<string, string> } = {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value);
    },
  };
  return store;
}

function groupsAfter(change: GroupsChange): Groups {
  if (!change.ok) throw new Error(change.reason);
  return change.groups;
}

describe("openSavedGroups", () => {
  it("keeps a new Group, Member and Expense after a reload", () => {
    let count = 0;
    const deps = { now: () => 1000, newId: () => `id-${++count}` };
    const store = storeWith(null);
    const page = openSavedGroups(store);

    let groups = groupsAfter(createGroup(page.groups, "Goa trip", deps));
    page.save(groups);
    groups = groupsAfter(
      addMember(groups, { groupId: "id-1", name: "Asha" }, deps)
    );
    page.save(groups);
    groups = groupsAfter(
      addExpense(
        groups,
        {
          groupId: "id-1",
          description: "Dinner",
          amount: "500",
          payerId: "id-2",
          memberIds: ["id-2"],
        },
        deps
      )
    );
    page.save(groups);

    const reloaded = openSavedGroups(store);
    expect(reloaded.loadRefusal).toBeNull();
    expect(reloaded.groups).toEqual(groups);
    expect(reloaded.groups[0]?.members[0]?.name).toBe("Asha");
    expect(reloaded.groups[0]?.expenses[0]?.amount).toBe(50000);
  });

  it("starts empty when nothing was saved", () => {
    expect(openSavedGroups(storeWith(null))).toMatchObject({
      groups: [],
      loadRefusal: null,
    });
  });

  it.each([
    ["newer", JSON.stringify({ version: 99, groups: [] }), NEWER_VERSION],
    ["unreadable", "{", UNREADABLE],
  ])("never saves over %s saved data", (_, saved, reason) => {
    const store = storeWith(saved);
    const page = openSavedGroups(store);
    expect(page).toMatchObject({ groups: [], loadRefusal: reason });

    page.save(
      groupsAfter(
        createGroup([], "Goa trip", { now: () => 1, newId: () => "id-1" })
      )
    );
    expect(store.items.get(SAVED_DATA_KEY)).toBe(saved);
  });

  it("saves nowhere without a store", () => {
    const page = openSavedGroups(undefined);
    expect(page).toMatchObject({ groups: [], loadRefusal: null });
    expect(() => page.save([])).not.toThrow();
  });

  it("saves every change under the one key", () => {
    const store = storeWith(saveGroups([]));
    openSavedGroups(store).save([]);
    expect([...store.items.keys()]).toEqual([SAVED_DATA_KEY]);
  });
});
