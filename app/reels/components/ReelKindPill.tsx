"use client";

import { REEL_TYPE_STYLES } from "@/app/[spotId]/components/reels/Reels.constants";
import { Text } from "@mantine/core";
import type { ReelKindCount } from "./ReelSpots.constants";

// A reel type and how many of it a spot has, like "Educational ×2", in that type's colours.
export function ReelKindPill({ kind, count }: ReelKindCount) {
  const style = REEL_TYPE_STYLES[kind];

  return (
    <Text
      component="span"
      fz={11}
      fw={900}
      lh={1}
      px={8}
      py={4}
      bg={style.tint}
      c={style.text}
      style={{ borderRadius: 10, border: `1px solid ${style.color}` }}
    >
      {count > 1 ? `${style.label} ×${count}` : style.label}
    </Text>
  );
}
