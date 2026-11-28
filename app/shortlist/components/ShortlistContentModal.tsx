"use client";

import type { ShortlistContent } from "@/lib/photo-spots";
import { Modal } from "@mantine/core";
import { ShortlistContentChoice } from "./ShortlistContentChoice";

type ShortlistContentModalProps = {
  // The list's name, e.g. "Today".
  listLabel: string;
  opened: boolean;
  onClose: () => void;
  spotTitle: string;
  // Adds the spot with the choice. The caller closes the modal once it's added.
  onPick: (content: ShortlistContent) => Promise<void>;
};

// Asks what a spot is being shot for as it's added to a list from the spot's own menu.
export function ShortlistContentModal({
  listLabel,
  opened,
  onClose,
  spotTitle,
  onPick,
}: ShortlistContentModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title={`Add to ${listLabel}`} centered>
      <ShortlistContentChoice spotTitle={spotTitle} onPick={onPick} />
    </Modal>
  );
}
