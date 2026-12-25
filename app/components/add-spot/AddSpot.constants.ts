export const SUGGESTED_SPOT_TAGS = [
  "sunrise",
  "rain",
  "sunset",
  "blue hour",
  "night",
  "fog",
  "snow",
  "autumn",
] as const;

export const SPOT_TAG_EMOJIS: Record<string, string> = {
  sunrise: "🌅",
  sunset: "🌇",
  "blue hour": "🏙️",
  night: "🌙",
  fog: "🌫️",
  rain: "🌧️",
  snow: "❄️",
  autumn: "🍂",
  // No longer offered, but spots tagged with it before still show it.
  any: "🌍",
};

export function formatSpotTag(tag: string) {
  const label = tag.replace(/\b\w/g, (letter) => letter.toUpperCase());
  const emoji = SPOT_TAG_EMOJIS[tag];
  return emoji ? `${label} ${emoji}` : label;
}
