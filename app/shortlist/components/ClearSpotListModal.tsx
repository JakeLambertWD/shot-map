"use client";

import { api } from "@/app/providers";
import type { SpotListId } from "@/lib/photo-spots";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { SPOT_LIST_PAGES } from "../SpotLists.constants";

type ClearSpotListModalProps = {
  list: SpotListId;
  opened: boolean;
  onClose: () => void;
};

// Confirms before taking every spot off a list. The spots themselves stay on the map.
export function ClearSpotListModal({ list, opened, onClose }: ClearSpotListModalProps) {
  const { label } = SPOT_LIST_PAGES[list];
  const utils = api.useUtils();

  const {
    mutate: clearList,
    isPending,
    error,
    reset,
  } = api.spotLists.clear.useMutation({
    onSuccess: async () => {
      await utils.spotLists.list.invalidate({ list });
      onClose();
    },
  });

  function close() {
    reset();
    onClose();
  }

  return (
    <Modal opened={opened} onClose={close} title={`Clear ${label}?`} centered>
      <Stack gap="md">
        <Text fz="sm">
          Every spot will be taken off {label}, shot or not. The spots stay on the map. This
          can&apos;t be undone.
        </Text>
        {error && (
          <Text fz="sm" c="red.5" role="alert">
            {error.message}
          </Text>
        )}
        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={close} disabled={isPending}>
            Cancel
          </Button>
          <Button color="red" loading={isPending} onClick={() => clearList({ list })}>
            Clear all
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
