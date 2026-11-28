"use client";

import {
  CAN_EDIT_SPOTS,
  SPOT_LISTS,
  type ShortlistContent,
  type SpotListId,
} from "@/lib/photo-spots";
import type { SpotDetail } from "@/server/routers/spots";
import { ActionIcon, Button, Group, Menu, Paper, Text, useMantineTheme } from "@mantine/core";
import {
  IconArrowsMove,
  IconDots,
  IconNavigation,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShortlistContentModal } from "@/app/shortlist/components/ShortlistContentModal";
import { SPOT_LIST_PAGES } from "@/app/shortlist/SpotLists.constants";
import { useSpotList } from "@/app/shortlist/useSpotList";
import { DeleteSpotModal } from "./DeleteSpotButton";
import { EditSpotModal } from "./EditSpotButton";
import { getDirectionsUrl } from "./SpotDetail.constants";

type SpotActionsProps = {
  spot: SpotDetail;
};

// The spot's menu, behind the ⋯ button in the header: Today, Shortlist, directions, edit,
// move and delete. The content tabs are the chips under the spot name.
export function SpotActions({ spot }: SpotActionsProps) {
  const theme = useMantineTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  // The list the spot is being added to, while its content is chosen.
  const [addingTo, setAddingTo] = useState<SpotListId | null>(null);
  const lists: Record<SpotListId, ReturnType<typeof useSpotList>> = {
    today: useSpotList("today"),
    shortlist: useSpotList("shortlist"),
  };
  // A message after adding or removing the spot, with a link to the list it changed.
  const [toast, setToast] = useState<{ message: string; href: string } | null>(null);

  // The "added" message hides itself after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Adding asks what the spot is being shot for first; removing happens straight away.
  async function toggleList(list: SpotListId) {
    const { label, href } = SPOT_LIST_PAGES[list];
    if (!lists[list].has(spot.id)) {
      setAddingTo(list);
      return;
    }
    try {
      await lists[list].remove(spot.id);
      setToast({ message: `Removed from ${label}`, href });
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : `Couldn't update ${label}`,
        href,
      });
    }
  }

  // Errors stay in the modal, which shows them under the options.
  async function addToList(content: ShortlistContent) {
    if (!addingTo) return;
    const { label, href } = SPOT_LIST_PAGES[addingTo];
    await lists[addingTo].add(spot.id, content);
    const count = lists[addingTo].spots.length + 1;
    setAddingTo(null);
    setToast({ message: `Added to ${label} · ${count} ${count === 1 ? "spot" : "spots"}`, href });
  }

  return (
    <>
      <Menu
        position="bottom-end"
        width={260}
        radius="md"
        shadow="md"
        // Bigger text, icons and tap targets than Mantine's compact default.
        styles={{
          item: { fontSize: 16, padding: "12px 14px", minHeight: 48 },
          itemSection: { marginInlineEnd: 12 },
        }}
      >
        <Menu.Target>
          <ActionIcon aria-label="Spot options" variant="subtle" color="teal.0" size={44}>
            <IconDots size={22} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {CAN_EDIT_SPOTS &&
            SPOT_LISTS.map((list) => {
              if (!lists[list].list.isSuccess) return null;
              const { label, icon: ListIcon } = SPOT_LIST_PAGES[list];
              const isOnList = lists[list].has(spot.id);
              return (
                <Menu.Item
                  key={list}
                  leftSection={
                    <ListIcon
                      size={20}
                      color={isOnList ? undefined : "var(--mantine-color-amber-5)"}
                    />
                  }
                  onClick={() => toggleList(list)}
                >
                  {isOnList ? `Remove from ${label}` : `Add to ${label}`}
                </Menu.Item>
              );
            })}
          <Menu.Item
            component="a"
            href={getDirectionsUrl(spot.latitude, spot.longitude)}
            target="_blank"
            rel="noreferrer"
            leftSection={<IconNavigation size={20} color={theme.other!.colors.teal} />}
          >
            Directions
          </Menu.Item>
          {CAN_EDIT_SPOTS && (
            <>
              <Menu.Item leftSection={<IconPencil size={20} />} onClick={() => setIsEditing(true)}>
                Edit spot
              </Menu.Item>
              <Menu.Item
                component={Link}
                href={`/?move=${spot.id}`}
                leftSection={<IconArrowsMove size={20} />}
              >
                Move pin
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item
                color="red"
                leftSection={<IconTrash size={20} />}
                onClick={() => setIsConfirmingDelete(true)}
              >
                Delete spot
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>

      {toast && (
        <Paper
          role="status"
          pos="fixed"
          bottom="var(--mantine-spacing-lg)"
          left="var(--mantine-spacing-md)"
          right="var(--mantine-spacing-md)"
          maw="28rem"
          mx="auto"
          p="xs"
          pl="md"
          radius="md"
          bg="teal.0"
          shadow="lg"
          style={{ zIndex: 300 }}
        >
          <Group justify="space-between" wrap="nowrap" gap="sm">
            <Text fz="sm" fw={700} c="teal.9">
              {toast.message}
            </Text>
            <Button component={Link} href={toast.href} radius="sm" autoContrast size="sm">
              View
            </Button>
          </Group>
        </Paper>
      )}

      {CAN_EDIT_SPOTS && (
        <>
          <ShortlistContentModal
            listLabel={addingTo ? SPOT_LIST_PAGES[addingTo].label : ""}
            opened={addingTo !== null}
            onClose={() => setAddingTo(null)}
            spotTitle={spot.title}
            onPick={addToList}
          />
          <EditSpotModal spot={spot} opened={isEditing} onClose={() => setIsEditing(false)} />
          <DeleteSpotModal
            spotId={spot.id}
            title={spot.title}
            photoCount={spot.photos.length}
            opened={isConfirmingDelete}
            onClose={() => setIsConfirmingDelete(false)}
          />
        </>
      )}
    </>
  );
}
