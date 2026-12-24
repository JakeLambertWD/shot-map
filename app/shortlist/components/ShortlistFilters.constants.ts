import type { ListSpot } from "@/server/routers/spotLists";
import { needsFilmer } from "./Shortlist.constants";

export type ShortlistFilters = {
  // Times of day; a spot matches if it suits any of them (or is tagged "any"). Empty shows all.
  times: string[];
  // Spots with any of these tags are hidden.
  leaveOut: string[];
  // Spots with (true) or without (false) reel ideas; null shows both.
  hasReels: boolean | null;
  // Hides spots needing a filmer, or shows only those; null shows both.
  filmer: "leave_out" | "only" | null;
};

export const EMPTY_SHORTLIST_FILTERS: ShortlistFilters = {
  times: [],
  leaveOut: [],
  hasReels: null,
  filmer: null,
};

// Keeps the filters while the user opens a spot and comes back to the list.
export const SHORTLIST_FILTERS_STORAGE_KEY = "photo-spots:shortlist-filters";

export const TIME_OF_DAY_TAGS = ["sunrise", "sunset", "blue hour", "night"] as const;

// Labels for the Filmer toggle, in its order.
export const FILMER_FILTER_OPTIONS = [
  { value: null, label: "Any" },
  { value: "leave_out", label: "Leave out" },
  { value: "only", label: "Only these" },
] as const satisfies readonly { value: ShortlistFilters["filmer"]; label: string }[];

const ANY_TAG = "any";

// The tags that can be left out: every one the list's spots use that isn't a time of day, plus any
// already chosen, so a choice can always be undone.
export function getLeaveOutOptions(spots: ListSpot[], leaveOut: string[]) {
  const tags = new Set([...spots.flatMap((spot) => spot.tags), ...leaveOut]);
  return [...tags]
    .filter((tag) => tag !== ANY_TAG && !TIME_OF_DAY_TAGS.some((time) => time === tag))
    .sort();
}

export function countShortlistFilters({ times, leaveOut, hasReels, filmer }: ShortlistFilters) {
  return times.length + leaveOut.length + (hasReels === null ? 0 : 1) + (filmer ? 1 : 0);
}

export function matchesShortlistFilters(spot: ListSpot, filters: ShortlistFilters) {
  const { times, leaveOut, hasReels, filmer } = filters;
  if (hasReels !== null && spot.reelKinds.length > 0 !== hasReels) return false;
  if (filmer && needsFilmer(spot) !== (filmer === "only")) return false;
  if (spot.tags.some((tag) => leaveOut.includes(tag))) return false;
  return times.length === 0 || spot.tags.some((tag) => tag === ANY_TAG || times.includes(tag));
}
