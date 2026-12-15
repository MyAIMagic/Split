import type { Groups } from "~/modules/groups";
import { groupsIn, versionIn } from "./shape";
import { addSettlements } from "./upgrades";

/**
 * One step that upgrades saved data from one version to the next. Step 1
 * takes version 1 data and returns version 2 data, and so on (ADR 0005).
 * Whatever it returns is checked by the next step, or by the final shape check.
 */
export type Upgrade = (older: Record<string, unknown>) => unknown;

/** The upgrade steps, oldest first: step 1 upgrades version 1 to 2. */
export const UPGRADES: readonly Upgrade[] = [addSettlements];

/** The Groups, an empty start, or a refusal with a reason the UI can show. */
export type Loaded =
  { ok: true; groups: Groups } | { ok: false; reason: string };

export const NEWER_VERSION =
  "Your Groups were saved by a newer version of Split, so they are not shown here. Split will not save over them.";

export const UNREADABLE =
  "Your saved Groups can't be read, so they are not shown here. Split will not save over them.";

/** The version this app saves: one more than its number of upgrade steps. */
export function currentVersion(upgrades = UPGRADES): number {
  return upgrades.length + 1;
}

/** The string to store for these Groups. */
export function saveGroups(groups: Groups, upgrades = UPGRADES): string {
  return JSON.stringify({ version: currentVersion(upgrades), groups });
}

/**
 * The Groups in a saved string. Nothing saved is an empty start. Older
 * versions are upgraded one step at a time; a newer version, or data that
 * can't be parsed or has the wrong shape, is refused.
 */
export function loadGroups(
  saved: string | null | undefined,
  upgrades = UPGRADES
): Loaded {
  if (!saved) return { ok: true, groups: [] };
  try {
    let data: unknown = JSON.parse(saved);
    const version = versionIn(data);
    if (version > currentVersion(upgrades)) {
      return { ok: false, reason: NEWER_VERSION };
    }
    for (const step of upgrades.slice(version - 1)) {
      data = step(Object(data));
    }
    return { ok: true, groups: groupsIn(data) };
  } catch {
    return { ok: false, reason: UNREADABLE };
  }
}
