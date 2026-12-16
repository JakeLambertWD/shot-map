"use client";

import { getSpotTabHref } from "@/app/[spotId]/components/SpotContentTabs.constants";
import { REEL_CARD_BORDER } from "@/app/[spotId]/components/reels/Reels.constants";
import {
  UPCOMING_POST_NUMBER_GUTTER,
  UpcomingPostNumber,
  type UpcomingPostDragHandle,
} from "@/app/captured/components/UpcomingPostNumber";
import { NeedsFilmerPill } from "@/app/reels/components/NeedsFilmerPill";
import { ReelKindPill } from "@/app/reels/components/ReelKindPill";
import { sortKindCounts } from "@/app/reels/components/ReelSpots.constants";
import { CAN_EDIT_SPOTS, type ShortlistContent, type SpotListId } from "@/lib/photo-spots";
import type { ListSpot } from "@/server/routers/spotLists";
import {
  ActionIcon,
  Center,
  Checkbox,
  Group,
  Image,
  Menu,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { IconCalendarEvent, IconDots, IconPhoto, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { SPOT_LIST_PAGES } from "../SpotLists.constants";
import { getSpotLabels, needsFilmer } from "./Shortlist.constants";
import { ShortlistContentMenu } from "./ShortlistContentMenu";
import classes from "./ShortlistSpots.module.css";

const PHOTO_WIDTH = 88;
const PHOTO_HEIGHT = 110;

type ShortlistSpotCardProps = {
  // The list the card is on, for its back link and Remove wording.
  list: SpotListId;
  spot: ListSpot;
  // Its place in the list.
  number: number;
  // Given, the number is a handle for dragging the spot into a new place.
  dragHandle?: UpcomingPostDragHandle;
  onContentChange: (content: ShortlistContent) => void;
  onRemove: () => void;
  isRemoving: boolean;
  // On the Shortlist: whether the spot is also on Today, and adding or removing it there.
  today?: { isOnToday: boolean; onToggle: () => void; isSaving: boolean };
  // On Today: ticks the spot off as shot. Shot spots fade, so what's left stands out.
  onShotChange?: (shot: boolean) => void;
};

// A spot on a list as a card, like a post on the Captured page: its cover photo, then its name,
// what it's being shot for, the conditions it suits and its reel types. Tapping the card opens the
// spot.
export function ShortlistSpotCard({
  list,
  spot,
  number,
  dragHandle,
  onContentChange,
  onRemove,
  isRemoving,
  today,
  onShotChange,
}: ShortlistSpotCardProps) {
  const isShot = Boolean(onShotChange) && spot.shot;
  const fade = isShot ? 0.5 : 1;

  // The spot's reel types, when it's being shot for a reel.
  const reelKinds = spot.content === "carousel" ? [] : sortKindCounts(spot.reelKinds);

  return (
    <Paper
      pos="relative"
      bg="teal.6"
      radius="md"
      p="sm"
      className={classes.row}
      style={{ border: REEL_CARD_BORDER }}
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        {spot.coverImageUrl ? (
          <Image
            src={spot.coverImageUrl}
            alt=""
            opacity={fade}
            w={PHOTO_WIDTH}
            h={PHOTO_HEIGHT}
            radius={6}
            fit="cover"
            style={{ flex: "none" }}
          />
        ) : (
          <Center
            w={PHOTO_WIDTH}
            h={PHOTO_HEIGHT}
            bg="teal.5"
            aria-hidden
            opacity={fade}
            style={{ borderRadius: 6, flex: "none" }}
          >
            <IconPhoto size={24} color="var(--mantine-color-teal-2)" />
          </Center>
        )}

        {/* The gutter less the card's own padding keeps the text clear of the menu and number. */}
        <Stack
          gap={4}
          flex={1}
          miw={0}
          opacity={fade}
          pr={`calc(${UPCOMING_POST_NUMBER_GUTTER}px - var(--mantine-spacing-sm))`}
        >
          <Text
            renderRoot={(props) => (
              <Link href={getSpotTabHref(spot.id, "showcase", list)} {...props} />
            )}
            className={classes.titleLink}
            ff="heading"
            fz={15}
            fw={600}
            lh={1.3}
            c="teal.0"
            td={isShot ? "line-through" : "none"}
            lineClamp={2}
          >
            {spot.title}
          </Text>
          <Group gap={6} mt={4} align="center">
            <ShortlistContentMenu
              className={classes.raised}
              spotTitle={spot.title}
              content={spot.content}
              onChange={onContentChange}
            />
            {getSpotLabels(spot).map(({ label, emoji }) =>
              emoji ? (
                <Text
                  key={label}
                  component="span"
                  role="img"
                  aria-label={label}
                  title={label}
                  fz="md"
                >
                  {emoji}
                </Text>
              ) : (
                <Text key={label} component="span" fz="xs" fw={700} c="teal.1">
                  {label}
                </Text>
              ),
            )}
          </Group>
          {reelKinds.length > 0 && (
            <Group gap={4} mt={2}>
              {reelKinds.map((kindCount) => (
                <ReelKindPill key={kindCount.kind} {...kindCount} />
              ))}
              {needsFilmer(spot) && <NeedsFilmerPill count={spot.needsFilmerCount} />}
            </Group>
          )}
        </Stack>
      </Group>

      {CAN_EDIT_SPOTS && (
        <Menu position="bottom-end" width={220} radius="md" shadow="md">
          <Menu.Target>
            <ActionIcon
              aria-label={`More for ${spot.title}`}
              variant="subtle"
              color="teal.1"
              size={40}
              pos="absolute"
              top={4}
              right={4}
              loading={isRemoving || today?.isSaving}
            >
              <IconDots size={20} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            {today && (
              <Menu.Item
                mih={44}
                leftSection={
                  <IconCalendarEvent
                    size={16}
                    color={today.isOnToday ? undefined : "var(--mantine-color-amber-5)"}
                  />
                }
                onClick={today.onToggle}
              >
                {today.isOnToday ? "Remove from Today" : "Add to Today"}
              </Menu.Item>
            )}
            <Menu.Item
              color="red"
              mih={44}
              leftSection={<IconTrash size={16} />}
              onClick={onRemove}
            >
              Remove from {SPOT_LIST_PAGES[list].label}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      )}

      {/* Between the menu and the number, in the gutter kept clear of the text. */}
      {onShotChange && (
        <Checkbox
          className={classes.raised}
          aria-label={`${spot.title}: shot`}
          checked={spot.shot}
          onChange={(event) => onShotChange(event.currentTarget.checked)}
          disabled={!CAN_EDIT_SPOTS}
          color="amber"
          iconColor="var(--mantine-color-teal-9)"
          size="md"
          radius="sm"
          pos="absolute"
          top="50%"
          right={14}
          style={{ transform: "translateY(-50%)" }}
        />
      )}

      <UpcomingPostNumber
        postId={spot.id}
        number={number}
        dragHandle={dragHandle}
        itemName="Spot"
      />
    </Paper>
  );
}
