import { formatSpotTag, SPOT_TAG_EMOJIS } from "@/app/components/add-spot/AddSpot.constants";

// A card's emoji labels, as on the spot page: the weather and times of day it suits. A tag
// without an emoji shows its name.
export function getSpotLabels(spot: { tags: string[] }) {
  return spot.tags.map((tag) => ({
    label: formatSpotTag(tag),
    emoji: SPOT_TAG_EMOJIS[tag] ?? null,
  }));
}

// Whether a spot's name or postcode contains the picker's search, ignoring case.
export function matchesSpotSearch(
  spot: { title: string; postcode: string | null },
  search: string,
) {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [spot.title, spot.postcode ?? ""].some((value) => value.toLowerCase().includes(query));
}

// Whether a spot has reels needing a filmer.
export function needsFilmer(spot: { needsFilmerCount: number }) {
  return spot.needsFilmerCount > 0;
}
