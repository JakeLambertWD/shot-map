"use client";

import type { SpotDetail } from "@/server/routers/spots";
import { Box, Group, Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { CarouselInstagramLink } from "./CarouselInstagramLink";
import { ShowcaseCarouselSection } from "./ShowcaseCarouselSection";
import { SpotPhotoTab } from "./SpotPhotoTab";

type ShowcaseCarouselsProps = {
  spot: SpotDetail;
  // Shown under the carousels.
  children?: ReactNode;
};

// The Carousel tab: the spot's carousel of photos under its Instagram inspo link. A spot that still
// has more than one carousel from before shows each with its title and menu, so the extras can be
// deleted.
export function ShowcaseCarousels({ spot, children }: ShowcaseCarouselsProps) {
  const [onlyCarousel] = spot.carousels;

  if (spot.carousels.length === 1) {
    return (
      <>
        <Group justify="flex-end" px="md" pb="xs">
          <CarouselInstagramLink spotId={spot.id} carousel={onlyCarousel} />
        </Group>
        <SpotPhotoTab
          spot={spot}
          photos={onlyCarousel.photos}
          kind="showcase"
          carouselId={onlyCarousel.id}
          showWeather
        >
          {children}
        </SpotPhotoTab>
      </>
    );
  }

  return (
    <Stack gap="lg">
      {spot.carousels.map((carousel, index) => (
        <ShowcaseCarouselSection
          key={carousel.id ?? "placeholder"}
          spot={spot}
          carousel={carousel}
          showWeather={index === 0}
          canDelete={spot.carousels.length > 1}
        />
      ))}

      {children && <Box px="md">{children}</Box>}
    </Stack>
  );
}
