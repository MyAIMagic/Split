import { useState } from "react";
import type { Groups } from "~/modules/groups";
import { loadGroups, saveGroups } from "~/modules/saved-data";

/** The one browser key every Group is saved under (ADR 0005). */
export const SAVED_DATA_KEY = "split";

/** Where the Groups are saved: `localStorage` in the browser. */
export type SavedDataStore = Pick<Storage, "getItem" | "setItem">;

/**
 * The Groups, loaded once from the store and saved to it after every change.
 * A refused load gives an empty start and turns saving off for the session,
 * so the saved data is never overwritten; `loadRefusal` says why.
 */
export function useSavedGroups(store: SavedDataStore | undefined) {
  const [loaded] = useState(() => loadGroups(store?.getItem(SAVED_DATA_KEY)));
  const [groups, setGroups] = useState<Groups>(loaded.ok ? loaded.groups : []);

  function changeGroups(changed: Groups) {
    setGroups(changed);
    if (loaded.ok) store?.setItem(SAVED_DATA_KEY, saveGroups(changed));
  }

  return {
    groups,
    changeGroups,
    loadRefusal: loaded.ok ? null : loaded.reason,
  };
}
