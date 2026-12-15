import { useState } from "react";
import type { Groups } from "~/modules/groups";
import { loadGroups, saveGroups } from "~/modules/saved-data";

/** The one browser key every Group is saved under (ADR 0005). */
export const SAVED_DATA_KEY = "split";

/** Where the Groups are saved: `localStorage` in the browser. */
export type SavedDataStore = Pick<Storage, "getItem" | "setItem">;

/** The Groups as the page opened them, and how to save a change to them. */
export type SavedGroups = {
  groups: Groups;
  loadRefusal: string | null;
  save: (changed: Groups) => void;
};

/**
 * Loads the Groups from the store, as the page does when it opens. A refused
 * load gives an empty start and a `save` that never writes, so the saved data
 * is never overwritten; `loadRefusal` says why.
 */
export function openSavedGroups(
  store: SavedDataStore | undefined
): SavedGroups {
  const loaded = loadGroups(store?.getItem(SAVED_DATA_KEY));
  if (!loaded.ok) {
    return { groups: [], loadRefusal: loaded.reason, save: () => {} };
  }
  return {
    groups: loaded.groups,
    loadRefusal: null,
    save: (changed) => store?.setItem(SAVED_DATA_KEY, saveGroups(changed)),
  };
}

/** The Groups, loaded once from the store and saved to it after every change. */
export function useSavedGroups(store: SavedDataStore | undefined) {
  const [opened] = useState(() => openSavedGroups(store));
  const [groups, setGroups] = useState<Groups>(opened.groups);

  function changeGroups(changed: Groups) {
    setGroups(changed);
    opened.save(changed);
  }

  return { groups, changeGroups, loadRefusal: opened.loadRefusal };
}
