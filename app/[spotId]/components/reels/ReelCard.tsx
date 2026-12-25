"use client";

import { api } from "@/app/providers";
import { CAN_EDIT_SPOTS } from "@/lib/photo-spots";
import type { SpotReel } from "@/server/routers/reels";
import {
  ActionIcon,
  Box,
  Button,
  Collapse,
  Group,
  Modal,
  Paper,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconChevronDown, IconChevronUp, IconPlus, IconUsers } from "@tabler/icons-react";
import { useState } from "react";
import { REEL_CARD_BORDER } from "./Reels.constants";
import { InstagramLinkSheet } from "./InstagramLinkSheet";
import { ReelClipEditor, type ReelClipDraft } from "./ReelClipEditor";
import { ReelClipRow } from "./ReelClipRow";
import { ReelHooks } from "./ReelHooks";
import { ReelInstagramButton } from "./ReelInstagramButton";
import { ReelLinks } from "./ReelLinks";
import { ReelTypePill } from "./ReelTypePill";

type ReelCardProps = {
  spotId: string;
  reel: SpotReel;
  expanded: boolean;
  onToggle: () => void;
  // On the combined Reels tab: show the reel's type as a pill that can be changed.
  showType?: boolean;
};

// Which clip is being edited: an existing clip's id, "new" for the add form, or none.
type ClipEditing = string | "new" | null;

export function ReelCard({ spotId, reel, expanded, onToggle, showType }: ReelCardProps) {
  const utils = api.useUtils();
  const [clipEditing, setClipEditing] = useState<ClipEditing>(null);
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  // The creator being edited, without its @; null when it isn't being edited.
  const [creatorDraft, setCreatorDraft] = useState<string | null>(null);
  // The link being changed in the sheet; null when adding one.
  const [editingLink, setEditingLink] = useState<string | null>(null);
  const [linkSheetOpen, setLinkSheetOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const refresh = () => utils.reels.list.invalidate({ spotId });
  const closeEditor = { onSuccess: async () => (await refresh(), setClipEditing(null)) };

  const addClip = api.reels.addClip.useMutation(closeEditor);
  const updateClip = api.reels.updateClip.useMutation(closeEditor);
  const deleteClip = api.reels.deleteClip.useMutation(closeEditor);
  const rename = api.reels.rename.useMutation({
    onSuccess: async () => (await refresh(), setTitleDraft(null)),
  });
  const deleteReel = api.reels.delete.useMutation({
    // The map's list counts each spot's reels for its Reels filter.
    onSuccess: () => Promise.all([refresh(), utils.spots.list.invalidate()]),
  });
  const setCreator = api.reels.setCreator.useMutation({
    onSuccess: async () => (await refresh(), setCreatorDraft(null)),
  });
  const setKind = api.reels.setKind.useMutation({ onSuccess: refresh });
  const setInstagramUrls = api.reels.setInstagramUrls.useMutation({ onSuccess: refresh });
  const setNeedsFilmer = api.reels.setNeedsFilmer.useMutation({ onSuccess: refresh });

  // Shows the new setting straight away while it saves.
  const needsFilmer = setNeedsFilmer.isPending
    ? setNeedsFilmer.variables.needsFilmer
    : reel.needsFilmer;

  // "@someone · 2 more hooks", leaving out what doesn't apply.
  const hookCount = reel.hooks.length;
  const summary = [
    reel.creator,
    hookCount > 0 && `${hookCount} more ${hookCount === 1 ? "hook" : "hooks"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  // Under the name: a people icon when it needs a filmer, then the summary.
  const summaryLine = (needsFilmer || summary) && (
    <Group gap={6} wrap="nowrap" miw={0}>
      {needsFilmer && (
        <IconUsers
          size={14}
          stroke={2.5}
          color="var(--mantine-color-amber-5)"
          aria-label="Needs filmer"
          role="img"
          style={{ flexShrink: 0 }}
        />
      )}
      {summary && (
        <Text fz="xs" c="teal.1" truncate>
          {summary}
        </Text>
      )}
    </Group>
  );

  const isSavingClip = addClip.isPending || updateClip.isPending || deleteClip.isPending;
  const clipError =
    addClip.error?.message ?? updateClip.error?.message ?? deleteClip.error?.message;

  function saveClip(draft: ReelClipDraft) {
    if (clipEditing === "new") addClip.mutate({ reelId: reel.id, ...draft });
    else if (clipEditing) updateClip.mutate({ id: clipEditing, ...draft });
  }

  function openLinkSheet(url: string | null) {
    setEditingLink(url);
    setLinkSheetOpen(true);
  }

  // Adds a link, or changes the one being edited; null removes it.
  function saveLink(url: string | null) {
    const instagramUrls =
      editingLink === null
        ? [...reel.instagramUrls, ...(url ? [url] : [])]
        : reel.instagramUrls.flatMap((saved) => (saved === editingLink ? (url ?? []) : saved));
    return setInstagramUrls.mutateAsync({ id: reel.id, instagramUrls });
  }

  function saveTitle() {
    if (titleDraft === null) return;
    if (!titleDraft.trim() || titleDraft.trim() === reel.title) return setTitleDraft(null);
    rename.mutate({ id: reel.id, title: titleDraft });
  }

  function saveCreator() {
    if (creatorDraft === null) return;
    const savedCreator = reel.creator?.replace(/^@/, "") ?? "";
    if (creatorDraft.trim() === savedCreator) return setCreatorDraft(null);
    setCreator.mutate({ id: reel.id, creator: creatorDraft });
  }

  return (
    <Paper bg="teal.6" radius="md" style={{ border: REEL_CARD_BORDER }}>
      <Group gap="xs" wrap="nowrap" align="flex-start" p="sm" pr="xs">
        {titleDraft !== null ? (
          <TextInput
            flex={1}
            aria-label="Reel name"
            value={titleDraft}
            onChange={(event) => setTitleDraft(event.currentTarget.value)}
            onBlur={saveTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") saveTitle();
              if (event.key === "Escape") setTitleDraft(null);
            }}
            maxLength={160}
            error={rename.error?.message}
            autoFocus
          />
        ) : (
          <Stack gap={6} flex={1} miw={0}>
            <UnstyledButton onClick={onToggle} aria-expanded={expanded}>
              <Stack gap={4}>
                <Title order={3} fz={expanded ? 16 : 15} lh={1.3} c="teal.0">
                  {reel.title}
                </Title>
                {!showType && summaryLine}
              </Stack>
            </UnstyledButton>
            {/* The pill is its own button, so it sits outside the expand/collapse button. */}
            {showType && (
              <Group gap={8} wrap="nowrap">
                <ReelTypePill
                  kind={reel.kind}
                  isSaving={setKind.isPending}
                  onChange={(kind) => setKind.mutate({ id: reel.id, kind })}
                />
                {summaryLine}
              </Group>
            )}
          </Stack>
        )}

        <ReelInstagramButton urls={reel.instagramUrls} onAdd={() => openLinkSheet(null)} />

        <ActionIcon
          aria-label={expanded ? "Collapse reel" : "Expand reel"}
          variant="transparent"
          color="teal.1"
          size={32}
          onClick={onToggle}
        >
          {expanded ? <IconChevronUp size={20} /> : <IconChevronDown size={20} />}
        </ActionIcon>
      </Group>

      <Collapse expanded={expanded}>
        <Box px="sm" pb="sm">
          <ReelHooks spotId={spotId} reel={reel} />

          <Box component="ol" m={0} p={0} style={{ listStyle: "none" }}>
            {reel.clips.map((clip, index) =>
              clipEditing === clip.id ? (
                <li key={clip.id}>
                  <ReelClipEditor
                    clipNumber={index + 1}
                    withFilmingNotes
                    initial={clip}
                    isSaving={isSavingClip}
                    error={clipError}
                    onSave={saveClip}
                    onCancel={() => setClipEditing(null)}
                    onDelete={() => deleteClip.mutate({ id: clip.id })}
                  />
                </li>
              ) : (
                <ReelClipRow
                  key={clip.id}
                  clip={clip}
                  clipNumber={index + 1}
                  onEdit={() => setClipEditing(clip.id)}
                />
              ),
            )}
          </Box>

          {CAN_EDIT_SPOTS &&
            (clipEditing === "new" ? (
              <ReelClipEditor
                clipNumber={reel.clips.length + 1}
                withFilmingNotes
                isSaving={isSavingClip}
                error={clipError}
                onSave={saveClip}
                onCancel={() => setClipEditing(null)}
              />
            ) : (
              <Button
                fullWidth
                h={44}
                mt="xs"
                variant="transparent"
                color="teal.1"
                leftSection={<IconPlus size={16} stroke={2.5} />}
                onClick={() => setClipEditing("new")}
                style={{ border: "1.5px dashed var(--mantine-color-teal-2)" }}
              >
                Add clip
              </Button>
            ))}

          <ReelLinks
            urls={reel.instagramUrls}
            onEdit={openLinkSheet}
            onAdd={() => openLinkSheet(null)}
          />

          {CAN_EDIT_SPOTS && creatorDraft !== null && (
            <TextInput
              mt="sm"
              label="Creator"
              placeholder="their.handle"
              leftSection={
                <Text component="span" c="teal.1" fw={700} aria-hidden>
                  @
                </Text>
              }
              value={creatorDraft}
              onChange={(event) => setCreatorDraft(event.currentTarget.value.replace(/^@+/, ""))}
              onBlur={saveCreator}
              onKeyDown={(event) => {
                if (event.key === "Enter") saveCreator();
                if (event.key === "Escape") setCreatorDraft(null);
              }}
              disabled={setCreator.isPending}
              error={setCreator.error?.message}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={60}
              autoFocus
            />
          )}

          {CAN_EDIT_SPOTS && (
            <Switch
              mt="sm"
              label="Needs filmer"
              checked={needsFilmer}
              onChange={(event) =>
                setNeedsFilmer.mutate({ id: reel.id, needsFilmer: event.currentTarget.checked })
              }
              disabled={setNeedsFilmer.isPending}
              error={setNeedsFilmer.error?.message}
              color="amber"
              size="md"
            />
          )}

          {CAN_EDIT_SPOTS && (
            <Group gap={0} mt="xs" justify="flex-end">
              <Button
                variant="subtle"
                color="teal.1"
                size="compact-sm"
                onClick={() => setTitleDraft(reel.title)}
              >
                Rename
              </Button>
              <Button
                variant="subtle"
                color="teal.1"
                size="compact-sm"
                onClick={() => setCreatorDraft(reel.creator?.replace(/^@/, "") ?? "")}
              >
                {reel.creator ? "Edit creator" : "Add creator"}
              </Button>
              <Button
                variant="subtle"
                color="red.5"
                size="compact-sm"
                onClick={() => setIsConfirmingDelete(true)}
              >
                Delete reel
              </Button>
            </Group>
          )}
        </Box>
      </Collapse>

      {CAN_EDIT_SPOTS && (
        <InstagramLinkSheet
          title={reel.title}
          currentUrl={editingLink}
          opened={linkSheetOpen}
          onClose={() => setLinkSheetOpen(false)}
          onSave={saveLink}
        />
      )}

      <Modal
        opened={isConfirmingDelete}
        onClose={() => setIsConfirmingDelete(false)}
        title="Delete this reel?"
        centered
      >
        <Stack gap="md">
          <Text fz="sm">
            <strong>{reel.title}</strong>
            {reel.clips.length > 0 &&
              ` and its ${reel.clips.length} ${reel.clips.length === 1 ? "clip" : "clips"}`}{" "}
            will be removed. This can&apos;t be undone.
          </Text>
          {deleteReel.error && (
            <Text fz="sm" c="red.5" role="alert">
              {deleteReel.error.message}
            </Text>
          )}
          <Group justify="flex-end" gap="sm">
            <Button
              variant="default"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={deleteReel.isPending}
            >
              Cancel
            </Button>
            <Button
              color="red"
              loading={deleteReel.isPending}
              onClick={() => deleteReel.mutate({ id: reel.id })}
            >
              Delete reel
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Paper>
  );
}
