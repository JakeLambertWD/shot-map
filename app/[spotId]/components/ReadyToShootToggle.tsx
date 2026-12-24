"use client";

import { SPOT_LIST_PAGES } from "@/app/shortlist/SpotLists.constants";
import { useSpotList } from "@/app/shortlist/useSpotList";
import { Switch } from "@mantine/core";
import { useState } from "react";

type ReadyToShootToggleProps = {
  spotId: string;
  onError: (message: string | null) => void;
};

const { label, icon: ListIcon } = SPOT_LIST_PAGES.shortlist;

// Puts the spot on the Ready to shoot page or takes it off, as a switch in the row under the
// photos, beside the weather button.
export function ReadyToShootToggle({ spotId, onError }: ReadyToShootToggleProps) {
  const { list, has, add, remove } = useSpotList("shortlist");
  // Where the switch was just moved to, shown straight away while it saves.
  const [pending, setPending] = useState<boolean | null>(null);

  async function toggle(isOn: boolean) {
    onError(null);
    setPending(isOn);
    try {
      await (isOn ? add(spotId) : remove(spotId));
    } catch (error) {
      onError(error instanceof Error ? error.message : `Couldn't update ${label}`);
    } finally {
      setPending(null);
    }
  }

  return (
    <Switch
      label={label}
      checked={pending ?? has(spotId)}
      onChange={(event) => toggle(event.currentTarget.checked)}
      disabled={!list.isSuccess || pending !== null}
      size="lg"
      color="amber.5"
      withThumbIndicator={false}
      thumbIcon={<ListIcon size={14} color="var(--mantine-color-teal-9)" />}
      style={{ flex: "none" }}
      styles={{
        body: { alignItems: "center" },
        label: { color: "var(--mantine-color-teal-0)", fontSize: 14, whiteSpace: "nowrap" },
      }}
    />
  );
}
