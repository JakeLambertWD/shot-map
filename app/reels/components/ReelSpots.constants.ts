import { REEL_TYPE_KINDS } from "@/app/[spotId]/components/reels/Reels.constants";
import type { ReelSpot } from "@/server/routers/reels";

// One pill on a spot's card: how many reels of a type it has that do, or don't, need a filmer.
export type ReelKindPillData = {
  kind: (typeof REEL_TYPE_KINDS)[number];
  count: number;
  needsFilmer: boolean;
};

// "1 reel" or "3 reels".
export function formatReelCount(count: number) {
  return `${count} ${count === 1 ? "reel" : "reels"}`;
}

// A spot's reel types as pills, in the reel type menu's order. A type with some reels that need a
// filmer and some that don't gets a pill for each, the ones needing a filmer first.
export function getReelKindPills(kinds: ReelSpot["kinds"]): ReelKindPillData[] {
  return REEL_TYPE_KINDS.flatMap((kind) =>
    kinds
      .filter((row) => row.kind === kind)
      .flatMap(({ count, needsFilmerCount }) => [
        { kind, count: needsFilmerCount, needsFilmer: true },
        { kind, count: count - needsFilmerCount, needsFilmer: false },
      ])
      .filter((pill) => pill.count > 0),
  );
}

// The Reels page's tabs: every spot, or the spots with one reel type.
export type ReelSpotsTabId = "all" | (typeof REEL_TYPE_KINDS)[number];

export const REEL_SPOTS_TAB_STORAGE_KEY = "reel-spots-tab";

export function isReelSpotsTabId(value: unknown): value is ReelSpotsTabId {
  return value === "all" || REEL_TYPE_KINDS.some((kind) => kind === value);
}

// The tab last open on the Reels page in this browser tab, or All.
export function readStoredTab(): ReelSpotsTabId {
  try {
    const stored =
      typeof window === "undefined" ? null : sessionStorage.getItem(REEL_SPOTS_TAB_STORAGE_KEY);
    return isReelSpotsTabId(stored) ? stored : "all";
  } catch {
    // Storage can be blocked; the page just opens on All.
    return "all";
  }
}

export const REEL_SPOTS_SEARCH_STORAGE_KEY = "reel-spots-search";

// The creator search last open on the Reels page in this browser tab, or null when it was closed.
export function readStoredSearch(): string | null {
  try {
    return typeof window === "undefined"
      ? null
      : sessionStorage.getItem(REEL_SPOTS_SEARCH_STORAGE_KEY);
  } catch {
    // Storage can be blocked; the page just opens without a search.
    return null;
  }
}

// Remembers the creator search for coming back to the page; null forgets it.
export function storeSearch(search: string | null) {
  try {
    if (search === null) sessionStorage.removeItem(REEL_SPOTS_SEARCH_STORAGE_KEY);
    else sessionStorage.setItem(REEL_SPOTS_SEARCH_STORAGE_KEY, search);
  } catch {
    // Not remembering the search is fine.
  }
}

export const REEL_SPOTS_FILMER_STORAGE_KEY = "reel-spots-filmer";

// Whether the Reels page was showing only spots needing a filmer, in this browser tab.
export function readStoredFilmerFilter(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      sessionStorage.getItem(REEL_SPOTS_FILMER_STORAGE_KEY) === "true"
    );
  } catch {
    return false;
  }
}

export function storeFilmerFilter(isOn: boolean) {
  try {
    if (isOn) sessionStorage.setItem(REEL_SPOTS_FILMER_STORAGE_KEY, "true");
    else sessionStorage.removeItem(REEL_SPOTS_FILMER_STORAGE_KEY);
  } catch {
    // Not remembering the filter is fine.
  }
}

// Whether a spot has a reel needing a filmer, on the given tab (all types, or one).
export function needsFilmerOnTab(spot: Pick<ReelSpot, "kinds">, tab: ReelSpotsTabId) {
  return spot.kinds.some((row) => (tab === "all" || row.kind === tab) && row.needsFilmerCount > 0);
}

// Puts the spots reordered within one tab back into the full order: they keep the places their
// tab's spots had, so the spots in other tabs don't move.
export function mergeTabOrder(allIds: string[], tabIds: string[]) {
  const inTab = new Set(tabIds);
  const reordered = [...tabIds];
  return allIds.map((id) => (inTab.has(id) ? reordered.shift()! : id));
}

// Whether any of a spot's reel ideas came from a creator matching the search, ignoring case and
// any leading @.
export function matchesCreatorSearch(spot: Pick<ReelSpot, "creators">, search: string) {
  const query = search.trim().replace(/^@+/, "").toLowerCase();
  if (!query) return true;
  return spot.creators.some((creator) => creator.replace(/^@+/, "").toLowerCase().includes(query));
}
