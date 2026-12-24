"use client";

import { formatSpotTag, SPOT_TAG_EMOJIS } from "@/app/components/add-spot/AddSpot.constants";
import { ActionIcon, useMantineTheme } from "@mantine/core";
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
    <ActionIcon
      aria-label="Weather"
      title="Weather"
      aria-haspopup="dialog"
      onClick={onClick}
      size={40}
      radius="sm"
      variant="default"
      bg="teal.6"
      bd={`1px solid ${theme.colors.teal[4]}`}
      style={{ flex: "none" }}
    >
      <IconCloud size={18} color={theme.colors.amber[5]} />
    </ActionIcon>
  );
}
