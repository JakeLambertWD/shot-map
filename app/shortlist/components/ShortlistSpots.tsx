"use client";

import { TabChips } from "@/app/components/tab-chips/TabChips";
import { UpcomingPostList } from "@/app/captured/components/UpcomingPostList";
import { CAN_EDIT_SPOTS, type ShortlistContent, type SpotListId } from "@/lib/photo-spots";
import {
  ActionIcon,
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Stack,
  Tabs,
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
import { ShortlistContentModal } from "./ShortlistContentModal";
import {
  isInShortlistTab,
  needsFilmer,
  SHORTLIST_TABS,
  type ShortlistTab,
} from "./Shortlist.constants";
import { ShortlistSpotCard } from "./ShortlistSpotCard";

type ShortlistSpotsProps = {
  list: SpotListId;
};

// A spot list's page (Today or the Shortlist): spots to shoot, as cards like the Captured page.
// Spots are added from here or from a spot's menu, joining the top of the Shortlist or the bottom
// of Today, and can be dragged into the order they'll be shot. The tabs narrow the list to spots shot for a carousel or a reel.
export function ShortlistSpots({ list }: ShortlistSpotsProps) {
  const page = SPOT_LIST_PAGES[list];
  const EmptyIcon = page.icon;
  const shortlist = useSpotList(list);
  // The Shortlist's cards can add their spot straight to Today.
  const today = useSpotList("today");
  const [savingTodaySpotId, setSavingTodaySpotId] = useState<string | null>(null);
  // The spot being added to Today, while what it's shot for there is chosen.
  const [addingToToday, setAddingToToday] = useState<{ id: string; title: string } | null>(null);
  const { isPending, isError, error } = shortlist.list;
  const [activeTab, setActiveTab] = useState<ShortlistTab>("all");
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

  // Adding to Today asks what the spot is being shot for first; removing happens straight away.
  async function toggleToday(spot: (typeof spots)[number]) {
    setActionError(null);
    if (!today.has(spot.id)) {
      setAddingToToday({ id: spot.id, title: spot.title });
      return;
    }
    setSavingTodaySpotId(spot.id);
    try {
      await today.remove(spot.id);
    } catch (todayFailure) {
      setActionError(
        todayFailure instanceof Error ? todayFailure.message : "Couldn't update Today.",
      );
    } finally {
      setSavingTodaySpotId(null);
    }
  }

  // Errors stay in the modal, which shows them under the options.
  async function addToToday(content: ShortlistContent) {
    if (!addingToToday) return;
    await today.add(addingToToday.id, content);
    setAddingToToday(null);
  }

  const tabs = SHORTLIST_TABS.map((tab) => ({
    ...tab,
    count: spots.filter((spot) => isInShortlistTab(spot.content, tab.id)).length,
  }));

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
        <Tabs
          value={activeTab}
          onChange={(tab) => tab && setActiveTab(tab as ShortlistTab)}
          variant="pills"
        >
          <TabChips tabs={tabs} value={activeTab} ariaLabel="Show spots for" />

          {actionError && (
            <Text fz="sm" c="red.5" px="md" pb="sm" role="alert">
              {actionError}
            </Text>
          )}

          {SHORTLIST_TABS.map((tab) => {
            const tabSpots = spots.filter((spot) => isInShortlistTab(spot.content, tab.id));
            return (
              <Tabs.Panel key={tab.id} value={tab.id}>
                {tabSpots.length === 0 ? (
                  <Center px="lg" pt="xl" fz="sm" c="teal.1" ta="center">
                    {onlyNeedsFilmer
                      ? `No ${tab.label.toLowerCase()} on ${page.label} need a filmer`
                      : `No ${tab.label.toLowerCase()} on ${page.label} yet`}
                  </Center>
                ) : (
                  <Box px="md" pt={4}>
                    {list === "today" && (
                      <Group justify="space-between" wrap="nowrap" pb="sm">
                        <Text fz="sm" c="teal.1">
                          {tabSpots.filter((spot) => spot.shot).length} of {tabSpots.length} shot
                        </Text>
                        {/* Only on the full list, as it also clears spots a narrowed list hides. */}
                        {CAN_EDIT_SPOTS && tab.id === "all" && !onlyNeedsFilmer && (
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
                      posts={tabSpots}
                      // Only the full list can be reordered, so a narrowed list never saves a
                      // partial order.
                      canReorder={CAN_EDIT_SPOTS && tab.id === "all" && !onlyNeedsFilmer}
                      onReorder={shortlist.saveOrder}
                      renderPost={(spot, number, dragHandle) => (
                        <ShortlistSpotCard
                          list={list}
                          spot={spot}
                          number={number}
                          dragHandle={dragHandle}
                          onContentChange={(content) => shortlist.saveContent(spot.id, content)}
                          onRemove={() => remove(spot.id)}
                          isRemoving={shortlist.removingSpotId === spot.id}
                          onShotChange={
                            list === "today"
                              ? (shot) => shortlist.saveShot(spot.id, shot)
                              : undefined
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
              </Tabs.Panel>
            );
          })}
        </Tabs>
      )}

      {CAN_EDIT_SPOTS && (
        <AddShortlistSpotsModal
          listLabel={page.label}
          opened={isAdding}
          onClose={() => setIsAdding(false)}
          shortlistSpotIds={shortlist.spots.map((spot) => spot.id)}
          onAdd={async (spotId, content) => {
            await shortlist.add(spotId, content);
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

      {CAN_EDIT_SPOTS && list === "shortlist" && (
        <ShortlistContentModal
          listLabel={SPOT_LIST_PAGES.today.label}
          opened={addingToToday !== null}
          onClose={() => setAddingToToday(null)}
          spotTitle={addingToToday?.title ?? ""}
          onPick={addToToday}
        />
      )}
    </Container>
  );
}
