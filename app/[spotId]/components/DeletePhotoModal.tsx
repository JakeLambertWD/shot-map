"use client";

import { api } from "@/app/providers";
import type { SpotDetail } from "@/server/routers/spots";
import { Button, Group, Image, Modal, Stack, Text } from "@mantine/core";

type Photo = SpotDetail["photos"][number];

type DeletePhotoModalProps = {
  spotId: string;
  // The photo to delete; null keeps the modal closed.
  photo: Photo | null;
  onClose: () => void;
  onDeleted: (photo: Photo) => void;
};

// Confirms before deleting a photo from the all-photos sheet. Creator shots have their own sheet,
// as they also live in the shared library.
export function DeletePhotoModal({ spotId, photo, onClose, onDeleted }: DeletePhotoModalProps) {
  const utils = api.useUtils();
  const {
    mutate: deletePhoto,
    isPending,
    error,
    reset,
  } = api.spots.deletePhoto.useMutation({
    onSuccess: async () => {
      // The first photo is the map pin and the spot lists' thumbnail, so refresh those too.
      await Promise.all([
        utils.spots.byId.invalidate({ id: spotId }),
        utils.spots.list.invalidate(),
        utils.spotLists.invalidate(),
        utils.reels.spots.invalidate(),
      ]);
    },
  });

  function close() {
    if (isPending) return;
    reset();
    onClose();
  }

  return (
    <Modal
      opened={photo !== null}
      onClose={close}
      title="Delete this photo?"
      centered
      // Above the all-photos sheet it's opened from.
      zIndex={300}
    >
      {photo && (
        <Stack gap="md">
          <Group wrap="nowrap" gap="sm">
            <Image src={photo.imageUrl} alt="" w={72} h={72} radius="sm" fit="cover" />
            <Text fz="sm">
              The photo{photo.caption ? " and its note" : ""} will be removed from this spot. This
              can&apos;t be undone.
            </Text>
          </Group>
          {error && (
            <Text fz="sm" c="red.5" role="alert">
              {error.message}
            </Text>
          )}
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={close} disabled={isPending}>
              Cancel
            </Button>
            <Button
              color="red"
              loading={isPending}
              onClick={() =>
                deletePhoto({ photoId: photo.id }, { onSuccess: () => onDeleted(photo) })
              }
            >
              Delete photo
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
