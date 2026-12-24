"use client";

import { api } from "@/app/providers";
import { TabChips } from "@/app/components/tab-chips/TabChips";
import type { SpotDetail } from "@/server/routers/spots";
import { CarouselInstagramLink } from "./CarouselInstagramLink";
import { REEL_TYPE_KINDS } from "./reels/Reels.constants";
import { SPOT_TABS, type SpotTabId } from "./SpotContentTabs.constants";

type ContentTabChipsProps = {
  spot: SpotDetail;
  value: SpotTabId;
};

// The content tabs as a row of chips under the spot name, with the carousel's Instagram inspo link
// on the right while the Carousel tab is open.
export function ContentTabChips({ spot, value }: ContentTabChipsProps) {
  // How many reel ideas it has; the same query the Reels tab uses, so it's shared.
  const reelsQuery = api.reels.list.useQuery({ spotId: spot.id, kinds: [...REEL_TYPE_KINDS] });

  // Showcase has its own photo counter, so it doesn't get a count here.
  const counts: Partial<Record<SpotTabId, number>> = {
    creator: spot.creatorPhotos.length,
    reels: reelsQuery.data?.length ?? 0,
  };

  // A spot with several carousels shows each one's link beside its title instead.
  const onlyCarousel = spot.carousels.length === 1 ? spot.carousels[0] : null;

  return (
    <TabChips
      tabs={SPOT_TABS.map((tab) => ({ ...tab, count: counts[tab.id] }))}
      value={value}
      ariaLabel="Spot content"
      rightSection={
        value === "showcase" &&
        onlyCarousel && <CarouselInstagramLink spotId={spot.id} carousel={onlyCarousel} />
      }
    />
  );
}
