import {
  IconCalendarEvent,
  IconLibraryPhoto,
  IconListNumbers,
  IconMovie,
  IconVideo,
} from "@tabler/icons-react";

// The pages in the map's menu, in labelled groups, in order. Each shows a count of what's on it.
export const APP_MENU_GROUPS = [
  {
    label: "Shoot",
    links: [
      { href: "/today", label: "Today", icon: IconCalendarEvent },
      { href: "/ready-to-shoot", label: "Ready to shoot", icon: IconListNumbers },
      { href: "/reels", label: "Reels", icon: IconVideo },
    ],
  },
  {
    label: "Content",
    links: [{ href: "/captured", label: "Captured", icon: IconLibraryPhoto }],
  },
  {
    label: "Guides",
    links: [{ href: "/b-roll", label: "B-roll shots", icon: IconMovie }],
  },
] as const;

export type AppMenuHref = (typeof APP_MENU_GROUPS)[number]["links"][number]["href"];
