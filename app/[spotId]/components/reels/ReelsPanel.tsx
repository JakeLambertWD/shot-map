"use client";

import { api } from "@/app/providers";
import { CAN_EDIT_SPOTS, type ReelKind } from "@/lib/photo-spots";
import { Button, Center, Group, Loader, Stack, Text } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { NewReelForm } from "./NewReelForm";
import { ReelCard } from "./ReelCard";
import { REEL_KIND_COPY, REELS_TAB_COPY } from "./Reels.constants";

type ReelsPanelProps = {
  spotId: string;
  // The reel types this tab lists: several for the Reels tab, just "pov" for Trial Reels.
  // New reels start as the first one.
  kinds: readonly ReelKind[];
};

// Reel ideas for one tab of a spot: each card opens to show its clip-by-clip breakdown. With
// several types, each card shows its type as a pill that can be changed.
export function ReelsPanel({ spotId, kinds }: ReelsPanelProps) {
  const kind = kinds[0];
  const isMixed = kinds.length > 1;
  const copy = isMixed ? REELS_TAB_COPY : REEL_KIND_COPY[kind];
  const reelsQuery = api.reels.list.useQuery({ spotId, kinds: [...kinds] });
  const [openReelId, setOpenReelId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const reels = reelsQuery.data ?? [];

  return (
    <Stack gap="sm" px="md" pt="xs" pb="xxl">
      <Group justify="space-between" mih={36}>
        <Text component="h2" ff="monospace" fz="xs" c="teal.1" tt="uppercase" lts="0.08em">
          Reel ideas · {reels.length}
        </Text>
        {CAN_EDIT_SPOTS && !isAdding && (
          <Button
            size="sm"
            leftSection={<IconPlus size={16} stroke={2.5} />}
            onClick={() => setIsAdding(true)}
            autoContrast
          >
            New reel
          </Button>
        )}
      </Group>

      {isAdding && (
        <NewReelForm
          spotId={spotId}
          initialKind={kind}
          showType={isMixed}
          placeholder={copy.placeholder}
          onCancel={() => setIsAdding(false)}
          onCreated={(id) => {
            setIsAdding(false);
            setOpenReelId(id);
          }}
        />
      )}

      {reelsQuery.isPending ? (
        <Center h={120}>
          <Loader color="amber" size="sm" />
        </Center>
      ) : reelsQuery.isError ? (
        <Text fz="sm" c="red.5" role="alert">
          Couldn&apos;t load reel ideas.
        </Text>
      ) : reels.length === 0 && !isAdding ? (
        <Center h={120} bg="teal.7" bdrs="md" c="teal.1" fz="sm" ta="center" px="md">
          {copy.emptyText}
        </Center>
      ) : (
        reels.map((reel) => (
          <ReelCard
            key={reel.id}
            spotId={spotId}
            reel={reel}
            expanded={openReelId === reel.id}
            onToggle={() => setOpenReelId((current) => (current === reel.id ? null : reel.id))}
            showType={isMixed}
          />
        ))
      )}
    </Stack>
  );
}
