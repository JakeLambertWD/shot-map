"use client";

import { api } from "@/app/providers";
import type { ShortlistContent } from "@/lib/photo-spots";

// The Shortlist list: spots to shoot in the near future, in order.
export function useShortlist() {
  const utils = api.useUtils();
  const list = api.shortlist.list.useQuery();
  const refresh = () => utils.shortlist.list.invalidate();

  const add = api.shortlist.add.useMutation({ onSuccess: refresh });
  const remove = api.shortlist.remove.useMutation({ onSuccess: refresh });
  const reorder = api.shortlist.reorder.useMutation();
  const setContent = api.shortlist.setContent.useMutation();

  const spots = list.data ?? [];

  // Shows the new order straight away, then saves it. On failure, puts back the saved order.
  function saveOrder(spotIds: string[]) {
    utils.shortlist.list.setData(undefined, (current) => {
      if (!current) return current;
      const byId = new Map(current.map((spot) => [spot.id, spot]));
      return spotIds.flatMap((id) => byId.get(id) ?? []);
    });
    reorder.mutate({ spotIds }, { onError: refresh });
  }

  // Shows the spot's new content straight away, then saves it. On failure, reloads the list.
  function saveContent(spotId: string, content: ShortlistContent) {
    utils.shortlist.list.setData(undefined, (current) =>
      current?.map((spot) => (spot.id === spotId ? { ...spot, content } : spot)),
    );
    setContent.mutate({ spotId, content }, { onError: refresh });
  }

  return {
    list,
    spots,
    has: (spotId: string) => spots.some((spot) => spot.id === spotId),
    add: (spotId: string, content: ShortlistContent) => add.mutateAsync({ spotId, content }),
    remove: (spotId: string) => remove.mutateAsync({ spotId }),
    saveOrder,
    saveContent,
    removingSpotId: remove.isPending ? remove.variables.spotId : null,
  };
}
