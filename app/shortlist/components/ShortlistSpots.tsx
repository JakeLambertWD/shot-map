"use client";

import { UpcomingPostList } from "@/app/captured/components/UpcomingPostList";
import { CAN_EDIT_SPOTS, type SpotListId } from "@/lib/photo-spots";
import {
  ActionIcon,
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconChevronLeft, IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { SPOT_LIST_PAGES } from "../SpotLists.constants";
import { useSpotList } from "../useSpotList";
import { FilmerFilterButton } from "@/app/reels/components/FilmerFilterButton";
import { AddShortlistSpotsModal } from "./AddShortlistSpotsModal";
import { ClearSpotListModal } from "./ClearSpotListModal";
import { needsFilmer } from "./Shortlist.constants";
import { ShortlistSpotCard } from "./ShortlistSpotCard";

type ShortlistSpotsProps = {
  list: SpotListId;
};

// A spot list's page (Today or the Shortlist): spots to shoot, as cards like the Captured page.
// Spots are added from here or from a spot's menu, joining the top of the Shortlist or the bottom
// of Today, and can be dragged into the order they'll be shot.
export function ShortlistSpots({ list }: ShortlistSpotsProps) {
  const page = SPOT_LIST_PAGES[list];
  const EmptyIcon = page.icon;
  const shortlist = useSpotList(list);
  // The Shortlist's cards can add their spot straight to Today.
  const today = useSpotList("today");
  const [savingTodaySpotId, setSavingTodaySpotId] = useState<string | null>(null);
  const { isPending, isError, error } = shortlist.list;
  // Only spots with reels needing a filmer.
  const [onlyNeedsFilmer, setOnlyNeedsFilmer] = useState(false);
  const spots = onlyNeedsFilmer ? shortlist.spots.filter(needsFilmer) : shortlist.spots;
  const [isAdding, setIsAdding] = useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function remove(spotId: string) {
    setActionError(null);
    try {
      await shortlist.remove(spotId);
    } catch (removeFailure) {
      setActionError(
        removeFailure instanceof Error ? removeFailure.message : "Couldn't remove that spot.",
      );
    }
  }

  async function toggleToday(spot: (typeof spots)[number]) {
    setActionError(null);
    setSavingTodaySpotId(spot.id);
    try {
      await (today.has(spot.id) ? today.remove(spot.id) : today.add(spot.id));
    } catch (todayFailure) {
      setActionError(
        todayFailure instanceof Error ? todayFailure.message : "Couldn't update Today.",
      );
    } finally {
      setSavingTodaySpotId(null);
    }
  }

  return (
    <Container size="30rem" px={0} pb="xxl" w="100%">
      <Group justify="space-between" wrap="nowrap" px="xs" my="sm">
        <ActionIcon
          component={Link}
          href="/"
          aria-label="Back to map"
          variant="subtle"
          color="teal.0"
          size={44}
        >
          <IconChevronLeft size={24} />
        </ActionIcon>
        <Title order={1} fz="lg" c="teal.0">
          {page.label}
        </Title>
        <Group gap={0} wrap="nowrap">
          {shortlist.spots.length > 0 && (
            <FilmerFilterButton isOn={onlyNeedsFilmer} onChange={setOnlyNeedsFilmer} />
          )}
          {CAN_EDIT_SPOTS ? (
            <ActionIcon
              aria-label={`Add spots to ${page.label}`}
              onClick={() => setIsAdding(true)}
              size={44}
              variant="transparent"
            >
              <Center w={32} h={32} bg="amber.5" style={{ borderRadius: 16 }}>
                <IconPlus size={18} stroke={2.8} color="var(--mantine-color-teal-9)" />
              </Center>
            </ActionIcon>
          ) : (
            <Box w={44} />
          )}
        </Group>
      </Group>

      {isPending ? (
        <Center mih="50vh">
          <Loader color="amber" />
        </Center>
      ) : isError ? (
        <Text c="red.5" px="md" role="alert">
          {error.message}
        </Text>
      ) : shortlist.spots.length === 0 ? (
        <Stack mih="60vh" align="center" justify="center" gap="sm" px="xl" ta="center">
          <EmptyIcon size={40} stroke={1.5} color="var(--mantine-color-teal-2)" />
          <Text fw={700} c="teal.0">
            {page.emptyTitle}
          </Text>
          <Text fz="sm" c="teal.1">
            {page.emptyText}
          </Text>
          {CAN_EDIT_SPOTS && (
            <Button
              mt="xs"
              h={48}
              radius="sm"
              leftSection={<IconPlus size={18} />}
              onClick={() => setIsAdding(true)}
              autoContrast
            >
              Add spots
            </Button>
          )}
        </Stack>
      ) : (
        <>
          {actionError && (
            <Text fz="sm" c="red.5" px="md" pb="sm" role="alert">
              {actionError}
            </Text>
          )}

          {spots.length === 0 ? (
            <Center px="lg" pt="xl" fz="sm" c="teal.1" ta="center">
              No spots on {page.label} need a filmer
            </Center>
          ) : (
            <Box px="md" pt={4}>
              {list === "today" && (
                <Group justify="space-between" wrap="nowrap" pb="sm">
                  <Text fz="sm" c="teal.1">
                    {spots.filter((spot) => spot.shot).length} of {spots.length} shot
                  </Text>
                  {/* Only on the full list, as it also clears spots a narrowed list hides. */}
                  {CAN_EDIT_SPOTS && !onlyNeedsFilmer && (
                    <Button
                      variant="subtle"
                      color="red.4"
                      size="compact-sm"
                      onClick={() => setIsConfirmingClear(true)}
                    >
                      Clear all
                    </Button>
                  )}
                </Group>
              )}
              <UpcomingPostList
                posts={spots}
                // Only the full list can be reordered, so a narrowed list never saves a partial
                // order.
                canReorder={CAN_EDIT_SPOTS && !onlyNeedsFilmer}
                onReorder={shortlist.saveOrder}
                renderPost={(spot, number, dragHandle) => (
                  <ShortlistSpotCard
                    list={list}
                    spot={spot}
                    number={number}
                    dragHandle={dragHandle}
                    onRemove={() => remove(spot.id)}
                    isRemoving={shortlist.removingSpotId === spot.id}
                    onShotChange={
                      list === "today" ? (shot) => shortlist.saveShot(spot.id, shot) : undefined
                    }
                    today={
                      list === "shortlist" && today.list.isSuccess
                        ? {
                            isOnToday: today.has(spot.id),
                            onToggle: () => toggleToday(spot),
                            isSaving: savingTodaySpotId === spot.id,
                          }
                        : undefined
                    }
                  />
                )}
              />
            </Box>
          )}
        </>
      )}

      {CAN_EDIT_SPOTS && (
        <AddShortlistSpotsModal
          listLabel={page.label}
          opened={isAdding}
          onClose={() => setIsAdding(false)}
          shortlistSpotIds={shortlist.spots.map((spot) => spot.id)}
          onAdd={async (spotId) => {
            await shortlist.add(spotId);
          }}
        />
      )}

      {CAN_EDIT_SPOTS && list === "today" && (
        <ClearSpotListModal
          list={list}
          opened={isConfirmingClear}
          onClose={() => setIsConfirmingClear(false)}
        />
      )}
    </Container>
  );
}
