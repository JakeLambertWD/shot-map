"use client";

import { CAN_EDIT_SPOTS } from "@/lib/photo-spots";
import type { SpotDetail } from "@/server/routers/spots";
import { ActionIcon, Button, Group, Menu, Paper, Text, useMantineTheme } from "@mantine/core";
import {
  IconArrowsMove,
  IconDots,
  IconMapPin,
  IconNavigation,
  IconTrash,
} from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SPOT_LIST_PAGES } from "@/app/shortlist/SpotLists.constants";
import { useSpotList } from "@/app/shortlist/useSpotList";
import { DeleteSpotModal } from "./DeleteSpotButton";
import { getDirectionsUrl } from "./SpotDetail.constants";

const { label, href, icon: TodayIcon } = SPOT_LIST_PAGES.today;

type SpotActionsProps = {
  spot: SpotDetail;
};

// The spot's menu, behind the ⋯ button in the header: Today, see on map, directions,
// move and delete. The content tabs are the chips under the spot name.
export function SpotActions({ spot }: SpotActionsProps) {
  const theme = useMantineTheme();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const today = useSpotList("today");
  const isOnToday = today.has(spot.id);
  // A message after adding or removing the spot, with a link to Today.
  const [toast, setToast] = useState<string | null>(null);

  // The "added" message hides itself after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function toggleToday() {
    try {
      if (isOnToday) {
        await today.remove(spot.id);
        setToast(`Removed from ${label}`);
      } else {
        await today.add(spot.id);
        const count = today.spots.length + 1;
        setToast(`Added to ${label} · ${count} ${count === 1 ? "spot" : "spots"}`);
      }
    } catch (error) {
      setToast(error instanceof Error ? error.message : `Couldn't update ${label}`);
    }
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
          {CAN_EDIT_SPOTS && today.list.isSuccess && (
            <Menu.Item
              leftSection={
                <TodayIcon
                  size={20}
                  color={isOnToday ? undefined : "var(--mantine-color-amber-5)"}
                />
              }
              onClick={toggleToday}
            >
              {isOnToday ? `Remove from ${label}` : `Add to ${label}`}
            </Menu.Item>
          )}
          <Menu.Item
            component={Link}
            href={`/?spot=${spot.id}`}
            leftSection={<IconMapPin size={20} color={theme.other!.colors.teal} />}
          >
            See on map
          </Menu.Item>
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
              {toast}
            </Text>
            <Button component={Link} href={href} radius="sm" autoContrast size="sm">
              View
            </Button>
          </Group>
        </Paper>
      )}

      {CAN_EDIT_SPOTS && (
        <>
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
