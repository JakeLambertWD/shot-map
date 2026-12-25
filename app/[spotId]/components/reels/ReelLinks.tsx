"use client";

import { CAN_EDIT_SPOTS, formatInstagramUrl, MAX_REEL_LINKS } from "@/lib/photo-spots";
import { ActionIcon, Anchor, Button, Group, Stack } from "@mantine/core";
import { IconBrandInstagram, IconPencil, IconPlus } from "@tabler/icons-react";

type ReelLinksProps = {
  urls: string[];
  onEdit: (url: string) => void;
  onAdd: () => void;
};

// A reel idea's Instagram inspo links: tap one to open it. Editors can change or remove each
// with its pencil, and add more.
export function ReelLinks({ urls, onEdit, onAdd }: ReelLinksProps) {
  if (urls.length === 0 && !CAN_EDIT_SPOTS) return null;

  return (
    <Stack gap={4} mt="sm">
      {urls.map((url) => (
        <Group key={url} gap="xs" wrap="nowrap">
          <IconBrandInstagram
            size={16}
            color="var(--mantine-color-amber-5)"
            aria-hidden
            style={{ flexShrink: 0 }}
          />
          <Anchor
            href={url}
            target="_blank"
            rel="noreferrer"
            fz="sm"
            c="teal.0"
            flex={1}
            miw={0}
            truncate
          >
            {formatInstagramUrl(url)}
          </Anchor>
          {CAN_EDIT_SPOTS && (
            <ActionIcon
              aria-label={`Edit link: ${formatInstagramUrl(url)}`}
              variant="subtle"
              color="teal.1"
              size={32}
              onClick={() => onEdit(url)}
            >
              <IconPencil size={16} />
            </ActionIcon>
          )}
        </Group>
      ))}

      {CAN_EDIT_SPOTS && urls.length < MAX_REEL_LINKS && (
        <Button
          variant="subtle"
          color="amber.5"
          size="compact-sm"
          leftSection={<IconPlus size={14} stroke={2.5} />}
          onClick={onAdd}
          style={{ alignSelf: "flex-start" }}
        >
          {urls.length === 0 ? "Add Instagram link" : "Add another link"}
        </Button>
      )}
    </Stack>
  );
}
