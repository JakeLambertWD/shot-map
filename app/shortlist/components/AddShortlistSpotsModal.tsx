"use client";

import { api } from "@/app/providers";
import { formatSpotLocation } from "@/app/components/sortable-spots/SortableSpots.constants";
import { SpotThumbnail } from "@/app/components/sortable-spots/SpotThumbnail";
import { Center, Loader, Modal, Stack, Text, TextInput, UnstyledButton } from "@mantine/core";
import { IconPlus, IconSearch } from "@tabler/icons-react";
import { useState } from "react";
import { matchesSpotSearch } from "./Shortlist.constants";

type AddShortlistSpotsModalProps = {
  // The list's name, e.g. "Today".
  listLabel: string;
  opened: boolean;
  onClose: () => void;
  // Spots already on the list, which the picker leaves out.
  shortlistSpotIds: string[];
  onAdd: (spotId: string) => Promise<void>;
};

// Picks spots to add to a spot list. Tapping a spot adds it. Several can be added in a row; each
// one leaves the list once it's added.
export function AddShortlistSpotsModal({
  listLabel,
  opened,
  onClose,
  shortlistSpotIds,
  onAdd,
}: AddShortlistSpotsModalProps) {
  const { data: allSpots, isPending, isError } = api.spots.list.useQuery();
  const [search, setSearch] = useState("");
  // The spot being added, and why the last one couldn't be.
  const [addingSpotId, setAddingSpotId] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  async function pickSpot(spot: { id: string; title: string }) {
    setAddError(null);
    setAddingSpotId(spot.id);
    try {
      await onAdd(spot.id);
    } catch (error) {
      setAddError(error instanceof Error ? error.message : `Couldn't add ${spot.title}.`);
    } finally {
      setAddingSpotId(null);
    }
  }

  const spots = (allSpots ?? [])
    .filter((spot) => !shortlistSpotIds.includes(spot.id))
    .filter((spot) => matchesSpotSearch(spot, search))
    .sort((a, b) => a.title.localeCompare(b.title));

  function close() {
    setSearch("");
    setAddError(null);
    onClose();
  }

  return (
    <Modal opened={opened} onClose={close} title={`Add to ${listLabel}`} size="lg">
      <Stack gap="sm">
        <TextInput
          size="md"
          placeholder="Search spots"
          aria-label="Search spots"
          leftSection={<IconSearch size={18} />}
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          data-autofocus
        />

        {addError && (
          <Text fz="sm" c="red.5" role="alert">
            {addError}
          </Text>
        )}

        {isPending ? (
          <Center h={120}>
            <Loader color="amber" size="sm" />
          </Center>
        ) : isError ? (
          <Text fz="sm" c="red.5" role="alert">
            Couldn&apos;t load spots.
          </Text>
        ) : spots.length === 0 ? (
          <Center h={120} c="teal.1" fz="sm" ta="center" px="md">
            {search.trim() ? "No spots match that search" : `Every spot is already on ${listLabel}`}
          </Center>
        ) : (
          <Stack gap={0} component="ul" m={0} p={0} style={{ listStyle: "none" }}>
            {spots.map((spot) => (
              <li key={spot.id}>
                <UnstyledButton
                  onClick={() => pickSpot(spot)}
                  disabled={addingSpotId !== null}
                  aria-label={`Add ${spot.title}`}
                  w="100%"
                  py="xs"
                  style={{ display: "flex", alignItems: "center", gap: 12 }}
                >
                  <SpotThumbnail coverImageUrl={spot.coverImageUrl} />
                  <Stack gap={4} flex={1} miw={0}>
                    <Text fw={700} c="teal.0" truncate>
                      {spot.title}
                    </Text>
                    <Text fz="xs" c="teal.1" truncate>
                      {formatSpotLocation(spot)}
                    </Text>
                  </Stack>
                  <Center w={32} style={{ flexShrink: 0 }}>
                    {addingSpotId === spot.id ? (
                      <Loader color="amber" size={20} />
                    ) : (
                      <IconPlus size={20} color="var(--mantine-color-amber-5)" aria-hidden />
                    )}
                  </Center>
                </UnstyledButton>
              </li>
            ))}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
