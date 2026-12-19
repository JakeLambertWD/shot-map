"use client";

import { REEL_TYPE_STYLES } from "@/app/[spotId]/components/reels/Reels.constants";
import { Group } from "@mantine/core";
import { IconUsers } from "@tabler/icons-react";
import type { ReelKindPillData } from "./ReelSpots.constants";

// A reel type and how many of it a spot has, like "Educational ×2", in that type's colours. A
// people icon marks reels that need someone else to film them.
export function ReelKindPill({ kind, count, needsFilmer }: ReelKindPillData) {
  const style = REEL_TYPE_STYLES[kind];

  return (
    <Group
      component="span"
      display="inline-flex"
      gap={4}
      wrap="nowrap"
      fz={11}
      fw={900}
      lh={1}
      px={8}
      py={4}
      bg={style.tint}
      c={style.text}
      title={needsFilmer ? "Needs a filmer" : undefined}
      style={{ borderRadius: 10, border: `1px solid ${style.color}` }}
    >
      {count > 1 ? `${style.label} ×${count}` : style.label}
      {needsFilmer && (
        <IconUsers
          size={12}
          stroke={2.5}
          role="img"
          aria-label="needs a filmer"
          // Keeps the pill the same height as one without the icon.
          style={{ flexShrink: 0, marginBlock: -1 }}
        />
      )}
    </Group>
  );
}
