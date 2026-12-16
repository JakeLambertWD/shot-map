import { Group } from "@mantine/core";
import { IconUsers } from "@tabler/icons-react";

// Shows that some of a spot's reels need someone else to film them, with how many when it's more
// than one.
export function NeedsFilmerPill({ count }: { count: number }) {
  const label = `${count} ${count === 1 ? "reel needs" : "reels need"} a filmer`;

  return (
    <Group
      component="span"
      gap={3}
      wrap="nowrap"
      fz={11}
      fw={900}
      lh={1}
      px={7}
      py={3}
      c="amber.5"
      aria-label={label}
      title={label}
      style={{ borderRadius: 10, border: "1px solid var(--mantine-color-amber-5)" }}
    >
      <IconUsers size={12} stroke={2.5} aria-hidden />
      {count > 1 && count}
    </Group>
  );
}
