"use client";

import type { ShortlistContent } from "@/lib/photo-spots";
import { Modal } from "@mantine/core";
import { ShortlistContentChoice } from "./ShortlistContentChoice";

type ShortlistContentModalProps = {
  opened: boolean;
  onClose: () => void;
  spotTitle: string;
  // Adds the spot with the choice. The caller closes the modal once it's added.
  onPick: (content: ShortlistContent) => Promise<void>;
};

// Asks what a spot is being shot for as it's added to Shortlist from the spot's own menu.
export function ShortlistContentModal({
  opened,
  onClose,
  spotTitle,
  onPick,
}: ShortlistContentModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="Add to Shortlist" centered>
      <ShortlistContentChoice spotTitle={spotTitle} onPick={onPick} />
    </Modal>
  );
}
