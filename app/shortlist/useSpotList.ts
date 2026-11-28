"use client";

import { api } from "@/app/providers";
import type { ShortlistContent, SpotListId } from "@/lib/photo-spots";

// One spot list (Today or the Shortlist): spots to shoot, in order.
export function useSpotList(list: SpotListId) {
  const utils = api.useUtils();
  const query = api.spotLists.list.useQuery({ list });
  const refresh = () => utils.spotLists.list.invalidate({ list });

  const add = api.spotLists.add.useMutation({ onSuccess: refresh });
  const remove = api.spotLists.remove.useMutation({ onSuccess: refresh });
  const reorder = api.spotLists.reorder.useMutation();
  const setContent = api.spotLists.setContent.useMutation();
  const setShot = api.spotLists.setShot.useMutation();

  const spots = query.data ?? [];

  // Shows the new order straight away, then saves it. On failure, puts back the saved order.
  function saveOrder(spotIds: string[]) {
    utils.spotLists.list.setData({ list }, (current) => {
      if (!current) return current;
      const byId = new Map(current.map((spot) => [spot.id, spot]));
      return spotIds.flatMap((id) => byId.get(id) ?? []);
    });
    reorder.mutate({ list, spotIds }, { onError: refresh });
  }

  // Shows the spot's new content straight away, then saves it. On failure, reloads the list.
  function saveContent(spotId: string, content: ShortlistContent) {
    utils.spotLists.list.setData({ list }, (current) =>
      current?.map((spot) => (spot.id === spotId ? { ...spot, content } : spot)),
    );
    setContent.mutate({ list, spotId, content }, { onError: refresh });
  }

  // Shows the tick straight away, then saves it. On failure, reloads the list.
  function saveShot(spotId: string, shot: boolean) {
    utils.spotLists.list.setData({ list }, (current) =>
      current?.map((spot) => (spot.id === spotId ? { ...spot, shot } : spot)),
    );
    setShot.mutate({ list, spotId, shot }, { onError: refresh });
  }

  return {
    list: query,
    spots,
    has: (spotId: string) => spots.some((spot) => spot.id === spotId),
    add: (spotId: string, content: ShortlistContent) => add.mutateAsync({ list, spotId, content }),
    remove: (spotId: string) => remove.mutateAsync({ list, spotId }),
    saveOrder,
    saveContent,
    saveShot,
    removingSpotId: remove.isPending ? remove.variables.spotId : null,
  };
}
