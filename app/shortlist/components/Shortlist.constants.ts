import { formatSpotTag, SPOT_TAG_EMOJIS } from "@/app/components/add-spot/AddSpot.constants";
import type { ShortlistContent } from "@/lib/photo-spots";
import { IconCamera, IconVideo, type Icon } from "@tabler/icons-react";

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

// The choices for what a Shortlist spot is being shot for, in menu order. A carousel is shown as
// a camera and a reel as a video camera.
export const SHORTLIST_CONTENT_OPTIONS = [
  {
    value: "carousel",
    label: "Carousel",
    description: "Photos for a carousel",
    icons: [IconCamera],
  },
  { value: "reel", label: "Reel", description: "Clips for a reel", icons: [IconVideo] },
  {
    value: "both",
    label: "Both",
    description: "Photos and clips",
    icons: [IconCamera, IconVideo],
  },
] as const satisfies readonly {
  value: ShortlistContent;
  label: string;
  description: string;
  icons: readonly Icon[];
}[];

export function getShortlistContentOption(content: ShortlistContent) {
  return (
    SHORTLIST_CONTENT_OPTIONS.find((option) => option.value === content) ??
    SHORTLIST_CONTENT_OPTIONS[2]
  );
}

// Whether a card shows the filmer pill: its reels need a filmer and it's being shot for a reel.
export function needsFilmer(spot: { content: ShortlistContent; needsFilmerCount: number }) {
  return spot.content !== "carousel" && spot.needsFilmerCount > 0;
}

// The page's tabs. A spot shot for both shows under Carousels and Reels.
export const SHORTLIST_TABS = [
  { id: "all", label: "All" },
  { id: "carousel", label: "Carousels" },
  { id: "reel", label: "Reels" },
] as const;

export type ShortlistTab = (typeof SHORTLIST_TABS)[number]["id"];

export function isInShortlistTab(content: ShortlistContent, tab: ShortlistTab) {
  return tab === "all" || content === tab || content === "both";
}
