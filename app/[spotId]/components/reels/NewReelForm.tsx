"use client";

import { api } from "@/app/providers";
import { isInstagramUrl, MAX_REEL_HOOKS, MAX_REEL_LINKS, type ReelKind } from "@/lib/photo-spots";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Input,
  Paper,
  Stack,
  Switch,
  Text,
  TextInput,
} from "@mantine/core";
import { IconBrandInstagram, IconPlus, IconX } from "@tabler/icons-react";
import { useRef, useState, type FormEvent } from "react";
import { ReelClipEditor, type ReelClipDraft } from "./ReelClipEditor";
import { ReelClipRow } from "./ReelClipRow";
import { REEL_CARD_BORDER } from "./Reels.constants";
import { ReelTypePill } from "./ReelTypePill";

type NewReelFormProps = {
  spotId: string;
  // The type a new reel starts as.
  initialKind: ReelKind;
  // Lets the type be picked, on the combined Reels tab.
  showType: boolean;
  placeholder: string;
  onCancel: () => void;
  onCreated: (reelId: string) => void;
};

// A hook, Instagram link or clip being written before the reel is saved, with a key for React.
type DraftHook = { key: number; text: string };
// showError waits for the field to be left before complaining about a half-typed link.
type DraftLink = { key: number; url: string; showError: boolean };
type DraftClip = ReelClipDraft & { key: number };

// Which clip is being written: a draft clip's key, "new" for the add form, or none.
type ClipEditing = number | "new" | null;

// Adds a reel idea with its type, creator, whether it needs someone to film, other hooks and
// clips all at once. Blank hooks aren't saved.
export function NewReelForm({
  spotId,
  initialKind,
  showType,
  placeholder,
  onCancel,
  onCreated,
}: NewReelFormProps) {
  const utils = api.useUtils();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ReelKind>(initialKind);
  // The Instagram creator, without its @.
  const [creator, setCreator] = useState("");
  // Starts with one empty field; blank links aren't saved.
  const [links, setLinks] = useState<DraftLink[]>([{ key: 0, url: "", showError: false }]);
  const [needsFilmer, setNeedsFilmer] = useState(false);
  const [hooks, setHooks] = useState<DraftHook[]>([]);
  const [clips, setClips] = useState<DraftClip[]>([]);
  const [clipEditing, setClipEditing] = useState<ClipEditing>(null);
  // Key 0 is the first link field.
  const nextKey = useRef(1);

  const createReel = api.reels.create.useMutation({
    onSuccess: async ({ id }) => {
      // The map's list counts each spot's reels for its Reels filter.
      void utils.spots.list.invalidate();
      await utils.reels.list.invalidate({ spotId });
      onCreated(id);
    },
  });

  function addHook() {
    setHooks((current) => [...current, { key: nextKey.current++, text: "" }]);
  }

  function addLink() {
    setLinks((current) => [...current, { key: nextKey.current++, url: "", showError: false }]);
  }

  function updateLink(key: number, changes: Partial<DraftLink>) {
    setLinks((current) =>
      current.map((link) => (link.key === key ? { ...link, ...changes } : link)),
    );
  }

  function saveClip(draft: ReelClipDraft) {
    if (clipEditing === "new") {
      setClips((current) => [...current, { ...draft, key: nextKey.current++ }]);
    } else if (clipEditing !== null) {
      setClips((current) =>
        current.map((clip) => (clip.key === clipEditing ? { ...draft, key: clip.key } : clip)),
      );
    }
    setClipEditing(null);
  }

  const isLinkValid = ({ url }: DraftLink) => !url.trim() || isInstagramUrl(url);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!links.every(isLinkValid)) {
      return setLinks((current) => current.map((link) => ({ ...link, showError: true })));
    }
    // Waits for an open clip to be saved or cancelled, so it isn't lost.
    if (!title.trim() || clipEditing !== null) return;

    createReel.mutate({
      spotId,
      kind,
      title,
      creator,
      instagramUrls: links.map((link) => link.url.trim()).filter(Boolean),
      needsFilmer,
      hooks: hooks.map((hook) => hook.text.trim()).filter(Boolean),
      clips: clips.map(({ description, onScreenText, howToFilm, durationSeconds }) => ({
        description,
        onScreenText,
        howToFilm,
        durationSeconds,
      })),
    });
  }

  const isSaving = createReel.isPending;

  return (
    <Paper bg="teal.6" radius="md" p="sm" style={{ border: REEL_CARD_BORDER }}>
      <form onSubmit={handleSubmit}>
        <Stack gap="sm">
          <TextInput
            label="Reel idea"
            placeholder={placeholder}
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
            maxLength={160}
            error={createReel.error?.message}
            autoFocus
          />

          {showType && (
            <Input.Wrapper label="Reel type">
              <Box pt={4}>
                <ReelTypePill kind={kind} onChange={setKind} />
              </Box>
            </Input.Wrapper>
          )}

          <TextInput
            label="Creator (optional)"
            placeholder="their.handle"
            leftSection={
              <Text component="span" c="teal.1" fw={700} aria-hidden>
                @
              </Text>
            }
            value={creator}
            onChange={(event) => setCreator(event.currentTarget.value.replace(/^@+/, ""))}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={60}
          />

          <Stack gap={6}>
            {links.map((link, index) => (
              <Group key={link.key} gap={4} wrap="nowrap" align="flex-start">
                <TextInput
                  flex={1}
                  label={index === 0 ? "Instagram links (optional)" : undefined}
                  aria-label={`Instagram link ${index + 1}`}
                  placeholder="https://www.instagram.com/reel/…"
                  leftSection={<IconBrandInstagram size={18} aria-hidden />}
                  value={link.url}
                  onChange={(event) => updateLink(link.key, { url: event.currentTarget.value })}
                  onBlur={() => updateLink(link.key, { showError: true })}
                  error={
                    link.showError && !isLinkValid(link)
                      ? "Paste a link from instagram.com, like a reel or post."
                      : null
                  }
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus={index > 0}
                />
                {index > 0 && (
                  <ActionIcon
                    aria-label={`Remove Instagram link ${index + 1}`}
                    variant="subtle"
                    color="teal.1"
                    size={36}
                    onClick={() =>
                      setLinks((current) => current.filter((other) => other.key !== link.key))
                    }
                  >
                    <IconX size={16} />
                  </ActionIcon>
                )}
              </Group>
            ))}
            {links.length < MAX_REEL_LINKS && (
              <Button
                variant="subtle"
                color="amber.5"
                size="compact-sm"
                leftSection={<IconPlus size={14} stroke={2.5} />}
                onClick={addLink}
                style={{ alignSelf: "flex-start" }}
              >
                Add another link
              </Button>
            )}
          </Stack>

          <Switch
            label="Needs filmer"
            checked={needsFilmer}
            onChange={(event) => setNeedsFilmer(event.currentTarget.checked)}
            color="amber"
            size="md"
          />

          <Stack gap={6}>
            <Text ff="monospace" fz="xs" c="teal.1" tt="uppercase" lts="0.08em">
              Other hooks · {hooks.filter((hook) => hook.text.trim()).length}
            </Text>
            {hooks.map((hook, index) => (
              <Group key={hook.key} gap={4} wrap="nowrap">
                <TextInput
                  flex={1}
                  aria-label={`Hook ${index + 1}`}
                  placeholder="e.g. Nobody shoots this rooftop from here"
                  value={hook.text}
                  onChange={(event) => {
                    const text = event.currentTarget.value;
                    setHooks((current) =>
                      current.map((other) => (other.key === hook.key ? { ...other, text } : other)),
                    );
                  }}
                  onKeyDown={(event) => {
                    // Enter adds another hook instead of saving the reel.
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    if (hook.text.trim() && hooks.length < MAX_REEL_HOOKS) addHook();
                  }}
                  maxLength={160}
                  autoFocus
                />
                <ActionIcon
                  aria-label={`Remove hook ${index + 1}`}
                  variant="subtle"
                  color="teal.1"
                  size={36}
                  onClick={() =>
                    setHooks((current) => current.filter((other) => other.key !== hook.key))
                  }
                >
                  <IconX size={16} />
                </ActionIcon>
              </Group>
            ))}
            {hooks.length < MAX_REEL_HOOKS && (
              <Button
                variant="subtle"
                color="amber.5"
                size="compact-sm"
                leftSection={<IconPlus size={14} stroke={2.5} />}
                onClick={addHook}
                style={{ alignSelf: "flex-start" }}
              >
                Add hook
              </Button>
            )}
          </Stack>

          <Stack gap={0}>
            <Text ff="monospace" fz="xs" c="teal.1" tt="uppercase" lts="0.08em" pb={6}>
              Clips · {clips.length}
            </Text>
            <Box component="ol" m={0} p={0} style={{ listStyle: "none" }}>
              {clips.map((clip, index) =>
                clipEditing === clip.key ? (
                  <li key={clip.key}>
                    <ReelClipEditor
                      clipNumber={index + 1}
                      withFilmingNotes
                      initial={clip}
                      isSaving={false}
                      onSave={saveClip}
                      onCancel={() => setClipEditing(null)}
                      onDelete={() => {
                        setClips((current) => current.filter((other) => other.key !== clip.key));
                        setClipEditing(null);
                      }}
                    />
                  </li>
                ) : (
                  <ReelClipRow
                    key={clip.key}
                    clip={{
                      id: String(clip.key),
                      description: clip.description,
                      onScreenText: clip.onScreenText ?? null,
                      howToFilm: clip.howToFilm ?? null,
                      durationSeconds: clip.durationSeconds,
                      position: index,
                    }}
                    clipNumber={index + 1}
                    onEdit={() => setClipEditing(clip.key)}
                  />
                ),
              )}
            </Box>
            {clipEditing === "new" ? (
              <ReelClipEditor
                clipNumber={clips.length + 1}
                withFilmingNotes
                isSaving={false}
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
                disabled={clipEditing !== null}
                style={{ border: "1.5px dashed var(--mantine-color-teal-2)" }}
              >
                Add clip
              </Button>
            )}
          </Stack>

          <Group gap="xs" justify="flex-end">
            <Button variant="default" onClick={onCancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isSaving}
              disabled={!title.trim() || clipEditing !== null}
              autoContrast
            >
              Add reel
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}
