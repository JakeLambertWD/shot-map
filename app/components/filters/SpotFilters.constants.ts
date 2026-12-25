import type { SpotSummary } from "@/server/routers/spots";
import { SPOT_TAG_EMOJIS, SUGGESTED_SPOT_TAGS } from "../add-spot/AddSpot.constants";

export type SpotFilters = {
  // Weather tags; a spot matches if it has any of them (or is tagged "any").
  weather: string[];
  // Spots with (true) or without (false) reel ideas; null shows both.
  hasReels: boolean | null;
};

// The filters the map starts with, and goes back to when they're cleared.
export const EMPTY_SPOT_FILTERS: SpotFilters = {
  weather: [],
  hasReels: null,
};

// Keeps the filters while the user opens a spot and comes back to the map.
export const SPOT_FILTERS_STORAGE_KEY = "photo-spots:filters";

// Labels for the Reels filter toggle, in its order.
export const REELS_FILTER_OPTIONS = [
  { value: null, label: "Any" },
  { value: true, label: "Has reels" },
  { value: false, label: "No reels" },
] as const satisfies readonly { value: boolean | null; label: string }[];

const ANY_WEATHER_TAG = "any";

export function formatWeatherLabel(tag: string) {
  return tag.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function getWeatherEmoji(tag: string) {
  return SPOT_TAG_EMOJIS[tag];
}

// The suggested weather options, then any custom ones spots use. "Any", which older spots can
// still have, isn't a filter.
export function getWeatherFilterOptions(spots: SpotSummary[]) {
  const options: string[] = [...SUGGESTED_SPOT_TAGS];
  for (const spot of spots) {
    for (const tag of spot.tags) {
      if (tag !== ANY_WEATHER_TAG && !options.includes(tag)) options.push(tag);
    }
  }
  return options;
}

export function countActiveFilters(filters: SpotFilters) {
  return filters.weather.length + (filters.hasReels === null ? 0 : 1);
}

export function matchesSpotFilters(spot: SpotSummary, filters: SpotFilters) {
  if (filters.hasReels !== null && spot.reelCount > 0 !== filters.hasReels) return false;
  if (
    filters.weather.length > 0 &&
    !spot.tags.some((tag) => tag === ANY_WEATHER_TAG || filters.weather.includes(tag))
  ) {
    return false;
  }
  return true;
}

export function readStoredFilters(): SpotFilters {
  try {
    const stored = sessionStorage.getItem(SPOT_FILTERS_STORAGE_KEY);
    if (!stored) return EMPTY_SPOT_FILTERS;
    const parsed = JSON.parse(stored) as Partial<SpotFilters>;
    return {
      weather: Array.isArray(parsed.weather)
        ? parsed.weather.filter((v) => typeof v === "string")
        : [],
      hasReels: typeof parsed.hasReels === "boolean" ? parsed.hasReels : null,
    };
  } catch {
    return EMPTY_SPOT_FILTERS;
  }
}

export function storeFilters(filters: SpotFilters) {
  try {
    if (countActiveFilters(filters) === 0) sessionStorage.removeItem(SPOT_FILTERS_STORAGE_KEY);
    else sessionStorage.setItem(SPOT_FILTERS_STORAGE_KEY, JSON.stringify(filters));
  } catch {
    // Storage can be unavailable (private mode); filters then last for this visit only.
  }
}
