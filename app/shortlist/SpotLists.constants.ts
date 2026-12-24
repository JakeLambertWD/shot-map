import type { SpotListId } from "@/lib/photo-spots";
import { IconCalendarEvent, IconListNumbers } from "@tabler/icons-react";

// The wording, link and icon for each spot list's page. The Today and Ready to shoot pages
// share one layout, set apart by these. Ready to shoot is still called the Shortlist in the code
// and database.
export const SPOT_LIST_PAGES = {
  today: {
    label: "Today",
    href: "/today",
    icon: IconCalendarEvent,
    emptyTitle: "Nothing on Today yet",
    emptyText: "Add the spots you're shooting today, then drag them into order.",
  },
  shortlist: {
    label: "Ready to shoot",
    href: "/ready-to-shoot",
    icon: IconListNumbers,
    emptyTitle: "Nothing ready to shoot yet",
    emptyText: "Add the spots you want to shoot soon, then drag them into order.",
  },
} as const satisfies Record<SpotListId, unknown>;
