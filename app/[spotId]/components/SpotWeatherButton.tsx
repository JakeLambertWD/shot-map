"use client";

import { formatSpotTag, SPOT_TAG_EMOJIS } from "@/app/components/add-spot/AddSpot.constants";
import { Button, useMantineTheme } from "@mantine/core";
import { IconCloud } from "@tabler/icons-react";

// The spot's weather as a row of emojis; a tag without one shows its name.
export function SpotWeatherEmojis({ tags }: { tags: string[] }) {
  return tags.map((tag) => (
    <span key={tag} role="img" aria-label={formatSpotTag(tag)} title={formatSpotTag(tag)}>
      {SPOT_TAG_EMOJIS[tag] ?? formatSpotTag(tag)}
    </span>
  ));
}

// Opens the weather picker. The weather itself shows as emojis on the left of the row.
// Styled like the all-photos button beside it.
export function SpotWeatherButton({ onClick }: { onClick: () => void }) {
  const theme = useMantineTheme();

  return (
    <Button
      onClick={onClick}
      h={40}
      px={12}
      radius="sm"
      variant="default"
      leftSection={<IconCloud size={16} color={theme.colors.amber[5]} />}
      style={{ flex: "none" }}
      styles={{
        root: {
          backgroundColor: theme.colors.teal[6],
          borderColor: theme.colors.teal[4],
          color: theme.colors.teal[0],
        },
        section: { marginInlineEnd: 6 },
      }}
    >
      Weather
    </Button>
  );
}
