import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createGroup } from "~/modules/groups";
import { NEWER_VERSION, saveGroups, UNREADABLE } from "~/modules/saved-data";
import { App } from "./App";
import { SAVED_DATA_KEY, type SavedDataStore } from "./useSavedGroups";

/** A store holding this string under the saved-data key, if any. */
function storeWith(saved: string | null): SavedDataStore & { sets: number } {
  return {
    sets: 0,
    getItem: (key) => (key === SAVED_DATA_KEY ? saved : null),
    setItem() {
      this.sets += 1;
    },
  };
}

describe("App", () => {
  it("shows the app name", () => {
    expect(renderToString(<App />)).toContain("Split");
  });

  it("starts on the Group list", () => {
    expect(renderToString(<App />)).toContain("No Groups yet");
  });

  it("starts empty when nothing was saved", () => {
    const html = renderToString(<App store={storeWith(null)} />);
    expect(html).toContain("No Groups yet");
    expect(html).not.toContain('role="alert"');
  });

  it("shows the saved Groups", () => {
    const change = createGroup([], "Goa trip", {
      now: () => 1000,
      newId: () => "id-1",
    });
    if (!change.ok) throw new Error(change.reason);
    const store = storeWith(saveGroups(change.groups));
    const html = renderToString(<App store={store} />);
    expect(html).toContain("Goa trip");
    expect(store.sets).toBe(0);
  });

  it.each([
    ["newer", JSON.stringify({ version: 99, groups: [] }), NEWER_VERSION],
    ["unreadable", "{", UNREADABLE],
  ])("says why it refused %s saved data", (_, saved, reason) => {
    const html = renderToString(<App store={storeWith(saved)} />);
    expect(html).toContain(reason.replace(/'/g, "&#x27;"));
    expect(html).toContain("No Groups yet");
  });
});
