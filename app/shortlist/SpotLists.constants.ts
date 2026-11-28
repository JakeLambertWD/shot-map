import type { SpotListId } from "@/lib/photo-spots";
import { IconCalendarEvent, IconListNumbers } from "@tabler/icons-react";

// The wording, link and icon for each spot list's page. The Today and Shortlist pages share one
// layout, set apart by these.
export const SPOT_LIST_PAGES = {
  today: {
    label: "Today",
    href: "/today",
    icon: IconCalendarEvent,
    emptyTitle: "Nothing on Today yet",
    emptyText: "Add the spots you're shooting today, then drag them into order.",
  },
  shortlist: {
    label: "Shortlist",
    href: "/shortlist",
    icon: IconListNumbers,
    emptyTitle: "Nothing on the Shortlist yet",
    emptyText: "Add the spots you want to shoot soon, then drag them into order.",
  },
} as const satisfies Record<SpotListId, unknown>;
