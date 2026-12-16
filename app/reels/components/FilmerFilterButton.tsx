import { ActionIcon } from "@mantine/core";
import { IconUsers } from "@tabler/icons-react";

type FilmerFilterButtonProps = {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

// A header toggle that narrows a list to spots with reels that need someone else to film them.
// Amber while on, like the filmer pill on the cards.
export function FilmerFilterButton({ isOn, onChange }: FilmerFilterButtonProps) {
  return (
    <ActionIcon
      aria-label="Only spots needing a filmer"
      aria-pressed={isOn}
      onClick={() => onChange(!isOn)}
      variant={isOn ? "light" : "subtle"}
      color={isOn ? "amber.5" : "teal.0"}
      size={44}
    >
      <IconUsers size={22} />
    </ActionIcon>
  );
}
