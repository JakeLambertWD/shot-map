"use client";

import { api } from "@/app/providers";
import { applySpotTitleCase, CAN_EDIT_SPOTS } from "@/lib/photo-spots";
import { ActionIcon, Group, TextInput, Title, Tooltip } from "@mantine/core";
import { IconPencil } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

type SpotTitleProps = {
  spotId: string;
  title: string;
};

// The spot name in the header, with a pencil beside it that swaps it for a text box to rename it.
export function SpotTitle({ spotId, title }: SpotTitleProps) {
  const utils = api.useUtils();
  // The name being typed; null while it isn't being renamed.
  const [draft, setDraft] = useState<string | null>(null);
  const {
    mutate: rename,
    isPending,
    error,
    reset,
  } = api.spots.rename.useMutation({
    onSuccess: async () => {
      // The map, the spot lists and the Reels page show the name too.
      await Promise.all([
        utils.spots.byId.invalidate({ id: spotId }),
        utils.spots.list.invalidate(),
        utils.spotLists.invalidate(),
        utils.reels.spots.invalidate(),
      ]);
      setDraft(null);
    },
  });

  function cancel() {
    reset();
    setDraft(null);
  }

  // Leaving the name blank or unchanged keeps the current one.
  function save() {
    if (draft === null || isPending) return;
    const nextTitle = draft.trim();
    if (!nextTitle || nextTitle === title) return cancel();
    rename({ id: spotId, title: nextTitle });
  }

  if (draft !== null) {
    return (
      <TextInput
        size="md"
        flex={1}
        aria-label="Spot name"
        value={draft}
        onChange={(event) => setDraft(applySpotTitleCase(event.currentTarget))}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") save();
          if (event.key === "Escape") cancel();
        }}
        error={error?.message}
        readOnly={isPending}
        maxLength={120}
        enterKeyHint="done"
        autoFocus
      />
    );
  }

  return (
    <Group justify="center" wrap="nowrap" gap={0} miw={0}>
      <TruncatedTitle title={title} />
      {CAN_EDIT_SPOTS && (
        <ActionIcon
          aria-label="Rename spot"
          variant="subtle"
          color="teal.1"
          size={44}
          onClick={() => setDraft(title)}
          style={{ flex: "none" }}
        >
          <IconPencil size={18} />
        </ActionIcon>
      )}
    </Group>
  );
}

// The name, cut short with "…" when it doesn't fit. When it's cut short, tapping or hovering it
// shows the full name in a tooltip.
function TruncatedTitle({ title }: { title: string }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const element = titleRef.current;
    if (!element) return;

    const check = () => setIsTruncated(element.scrollWidth > element.clientWidth);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [title]);

  return (
    <Tooltip
      label={title}
      disabled={!isTruncated}
      events={{ hover: true, focus: true, touch: true }}
      multiline
      maw={280}
      withArrow
    >
      <Title
        ref={titleRef}
        order={1}
        fz="lg"
        c="teal.0"
        miw={0}
        tabIndex={isTruncated ? 0 : undefined}
        style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
      >
        {title}
      </Title>
    </Tooltip>
  );
}
