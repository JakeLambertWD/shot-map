"use client";

import { useSortedSpotTags } from "@/app/components/add-spot/useSortedSpotTags";
import { api } from "@/app/providers";
import { MAX_SPOT_TAGS } from "@/lib/photo-spots";
import { Button, Chip, Drawer, Group, Stack, Text, useMantineTheme } from "@mantine/core";

type SpotWeatherSheetProps = {
  spotId: string;
  tags: string[];
  opened: boolean;
  onClose: () => void;
};

// Picks the weather a spot suits straight from the spot page. Each tap saves at once and
// shows straight away; a failed save puts the old weather back.
export function SpotWeatherSheet({ spotId, tags, opened, onClose }: SpotWeatherSheetProps) {
  const theme = useMantineTheme();
  const utils = api.useUtils();
  const options = useSortedSpotTags(tags);

  const updateTags = api.spots.updateTags.useMutation({
    onMutate: async ({ tags: nextTags }) => {
      await utils.spots.byId.cancel({ id: spotId });
      const previous = utils.spots.byId.getData({ id: spotId });
      utils.spots.byId.setData({ id: spotId }, (spot) => spot && { ...spot, tags: nextTags });
      return { previous };
    },
    onError: (_error, _input, context) => {
      utils.spots.byId.setData({ id: spotId }, context?.previous);
    },
    onSettled: () =>
      Promise.all([utils.spots.byId.invalidate({ id: spotId }), utils.spots.list.invalidate()]),
  });

  const isFull = tags.length >= MAX_SPOT_TAGS;

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="bottom"
      withCloseButton={false}
      overlayProps={{ backgroundOpacity: 0.6 }}
      styles={{
        content: {
          backgroundColor: theme.colors.teal[7],
          borderTop: `1px solid ${theme.colors.teal[4]}`,
          borderRadius: "20px 20px 0 0",
          maxWidth: "36rem",
          margin: "0 auto",
          height: "auto",
          flex: "none",
          width: "100%",
        },
        body: { padding: "20px 20px 24px" },
      }}
    >
      <Stack gap="md">
        <Stack gap={4}>
          <Text component="h2" ff="heading" fz={17} fw={600} c="teal.0" m={0}>
            Weather
          </Text>
          <Text fz="sm" c="teal.1">
            {isFull
              ? `Up to ${MAX_SPOT_TAGS}. Untick one to pick another.`
              : "Tap to add or remove."}
          </Text>
        </Stack>

        <Chip.Group
          multiple
          value={tags}
          onChange={(nextTags) => updateTags.mutate({ id: spotId, tags: nextTags })}
        >
          <Group gap="xs">
            {options.map((option) => (
              <Chip
                key={option.value}
                value={option.value}
                size="md"
                disabled={isFull && !tags.includes(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </Group>
        </Chip.Group>

        {updateTags.error && (
          <Text fz="sm" c="red.4" role="alert">
            Couldn&apos;t save the weather. Try again.
          </Text>
        )}

        <Button h={52} radius="sm" autoContrast fz={15} fw={900} onClick={onClose}>
          Done
        </Button>
      </Stack>
    </Drawer>
  );
}
