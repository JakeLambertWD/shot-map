// Shared by the map UI, the spots tRPC router and the photo upload route.

// A switch to turn every edit off. Everything already needs someone signed in, and each person
// only sees and changes their own spots.
export const CAN_EDIT_SPOTS = true;

export const SPOT_PHOTO_UPLOAD_URL = "/api/spot-photos/upload";
export const SPOT_PHOTO_PATH_PREFIX = "spots/";
export const SPOT_PHOTO_MAX_BYTES = 20 * 1024 * 1024;
export const SPOT_PHOTO_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

// Upcoming Posts keep their photos and videos under their own prefix in the same Blob store.
export const UPCOMING_MEDIA_PATH_PREFIX = "upcoming/";
// Videos must be compressed with scripts/compress-videos.sh first: MP4 only, small enough that
// playing one doesn't eat into the Blob store's monthly data transfer.
export const UPCOMING_VIDEO_TYPES = ["video/mp4"] as const;
export const UPCOMING_VIDEO_MAX_BYTES = 8 * 1024 * 1024;
export const MAX_UPCOMING_MEDIA = 20;

// Uploaded files never change (each gets a random suffix), so browsers can keep them for a year.
export const BLOB_CACHE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export const MAX_SPOT_PHOTOS = 10;
export const MAX_SPOT_TAGS = 8;

export const PHOTO_KINDS = ["showcase", "creator", "editing"] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];

// The lists spots can be put on to shoot: Today, and the Shortlist for the near future. A spot
// can be on both.
export const SPOT_LISTS = ["today", "shortlist"] as const;
export type SpotListId = (typeof SPOT_LISTS)[number];

// Only accept photos that were uploaded to this project's public Vercel Blob store.
export function isSpotPhotoUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com") &&
      url.pathname.startsWith(`/${SPOT_PHOTO_PATH_PREFIX}`)
    );
  } catch {
    return false;
  }
}

// Only accept Upcoming Post media that was uploaded to this project's public Vercel Blob store.
export function isUpcomingMediaUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com") &&
      url.pathname.startsWith(`/${UPCOMING_MEDIA_PATH_PREFIX}`)
    );
  } catch {
    return false;
  }
}

// Saved ids for the reel tabs. "pov" was the Trial Reels tab, since removed.
export const REEL_KINDS = [
  "bts",
  "educational",
  "humour",
  "still_frames",
  "location_reveal",
  "showcase",
  "pov",
] as const;
export type ReelKind = (typeof REEL_KINDS)[number];

// Alternative hooks a reel idea can have, beside its name.
export const MAX_REEL_HOOKS = 10;

// Instagram inspo links a reel idea can have.
export const MAX_REEL_LINKS = 10;

// Reel ideas that can be added along with a new spot.
export const MAX_SPOT_REELS = 20;

// "https://www.instagram.com/reel/abc/" → "reel/abc", for showing links in a list.
export function formatInstagramUrl(value: string) {
  return new URL(value).pathname.replace(/^\/|\/$/g, "");
}

// Reel inspo links must point at Instagram (a reel, post, etc.).
export function isInstagramUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return (
      url.protocol === "https:" &&
      (url.hostname === "instagram.com" || url.hostname.endsWith(".instagram.com")) &&
      url.pathname.length > 1
    );
  } catch {
    return false;
  }
}

// Drops tracking parameters like ?igsh=… so saved links stay tidy.
export function cleanInstagramUrl(value: string) {
  const url = new URL(value.trim());
  return `https://www.instagram.com${url.pathname}`;
}

// Capitalises every word of a spot name as it is typed, e.g. "view from the shard" → "View From The Shard".
// Only the first letter of each word changes, so "LSEG" or "McDonald's" stay as typed,
// and the length never changes, which keeps the cursor in place.
export function formatSpotTitle(value: string) {
  return value.replace(/\S+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

// Formats the spot name input in place and keeps the cursor where it was.
export function applySpotTitleCase(input: HTMLInputElement) {
  const formatted = formatSpotTitle(input.value);
  if (formatted !== input.value) {
    const { selectionStart, selectionEnd } = input;
    input.value = formatted;
    input.setSelectionRange(selectionStart, selectionEnd);
  }
  return formatted;
}
