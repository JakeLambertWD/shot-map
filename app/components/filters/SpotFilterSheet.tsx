"use client";

import type { SpotSummary } from "@/server/routers/spots";
import {
  Box,
  Button,
  Drawer,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
  useMantineTheme,
} from "@mantine/core";
import { useMemo, useState, type ReactNode } from "react";
import {
  countActiveFilters,
  EMPTY_SPOT_FILTERS,
  formatWeatherLabel,
  getWeatherEmoji,
  getWeatherFilterOptions,
  matchesSpotFilters,
  POSTED_FILTER_OPTIONS,
  REELS_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  type SpotFilters,
} from "./SpotFilters.constants";

type SpotFilterSheetProps = {
  opened: boolean;
  onClose: () => void;
  filters: SpotFilters;
  onApply: (filters: SpotFilters) => void;
  spots: SpotSummary[];
};

// Bottom sheet for filtering the map by posted, reels, weather and status.
// Choices are drafts until "Show N spots" applies them.
export function SpotFilterSheet({
  opened,
  onClose,
  filters,
  onApply,
  spots,
}: SpotFilterSheetProps) {
  const theme = useMantineTheme();

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="bottom"
      size="auto"
      title="Filters"
      overlayProps={{ backgroundOpacity: 0.5 }}
      closeButtonProps={{ "aria-label": "Close filters", size: "lg" }}
      styles={{
        content: {
          backgroundColor: theme.colors.teal[7],
          borderTop: `1px solid ${theme.colors.teal[4]}`,
          borderRadius: "20px 20px 0 0",
          maxWidth: "36rem",
          margin: "0 auto",
          height: "auto",
          maxHeight: "90dvh",
          flex: "none",
          width: "100%",
        },
        header: { backgroundColor: theme.colors.teal[7], paddingBottom: 4 },
        title: {
          fontFamily: "var(--mantine-font-family-headings)",
          fontSize: 18,
          fontWeight: 600,
          color: theme.colors.teal[0],
        },
        body: { padding: 0 },
      }}
    >
      {/* Remounted on each open so the drafts start from the applied filters. */}
      {opened && (
        <FilterSheetBody
          initialFilters={filters}
          spots={spots}
          onApply={(next) => {
            onApply(next);
            onClose();
          }}
        />
      )}
    </Drawer>
  );
}

function FilterSheetBody({
  initialFilters,
  spots,
  onApply,
}: {
  initialFilters: SpotFilters;
  spots: SpotSummary[];
  onApply: (filters: SpotFilters) => void;
}) {
  const theme = useMantineTheme();
  const [draft, setDraft] = useState(initialFilters);

  const weatherOptions = useMemo(() => getWeatherFilterOptions(spots), [spots]);
  const matchCount = spots.filter((spot) => matchesSpotFilters(spot, draft)).length;
  const hasFilters = countActiveFilters(draft) > 0;

  function toggleWeather(tag: string) {
    setDraft((current) => ({
      ...current,
      weather: current.weather.includes(tag)
        ? current.weather.filter((value) => value !== tag)
        : [...current.weather, tag],
    }));
  }

  const idle = {
    backgroundColor: theme.colors.teal[5],
    border: `1px solid ${theme.colors.teal[4]}`,
    color: theme.colors.teal[0],
  };
  const active = {
    backgroundColor: theme.colors.amber[5],
    border: `1px solid ${theme.colors.amber[5]}`,
    color: theme.colors.teal[9],
    fontWeight: 900,
  };

  return (
    <>
      <Stack gap="lg" px="lg" pt="xs" pb="md">
        <FilterSection label="Posted">
          <FilterSegments
            options={POSTED_FILTER_OPTIONS}
            value={draft.posted}
            onChange={(posted) => setDraft((current) => ({ ...current, posted }))}
          />
        </FilterSection>

        <FilterSection label="Reels">
          <FilterSegments
            options={REELS_FILTER_OPTIONS}
            value={draft.hasReels}
            onChange={(hasReels) => setDraft((current) => ({ ...current, hasReels }))}
          />
        </FilterSection>

        <FilterSection label="Weather">
          <Group gap={8}>
            {weatherOptions.map((tag) => {
              const isOn = draft.weather.includes(tag);
              const emoji = getWeatherEmoji(tag);
              return (
                <UnstyledButton
                  key={tag}
                  aria-pressed={isOn}
                  onClick={() => toggleWeather(tag)}
                  h={40}
                  px={14}
                  fz="sm"
                  fw={700}
                  style={{
                    ...(isOn ? active : idle),
                    borderRadius: 20,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {emoji && <span aria-hidden>{emoji}</span>}
                  {formatWeatherLabel(tag)}
                </UnstyledButton>
              );
            })}
          </Group>
        </FilterSection>

        <FilterSection label="Status">
          <FilterSegments
            options={STATUS_FILTER_OPTIONS.map((option) => ({
              value: option.value === "any" ? null : option.value,
              label: option.label,
            }))}
            value={draft.status}
            onChange={(status) => setDraft((current) => ({ ...current, status }))}
          />
        </FilterSection>
      </Stack>

      <Group
        gap={10}
        wrap="nowrap"
        px="lg"
        pt="md"
        pb="lg"
        style={{ borderTop: `1px solid ${theme.colors.teal[5]}` }}
      >
        <Button
          variant="outline"
          color={theme.colors.teal[3]}
          c="teal.0"
          size="lg"
          radius="sm"
          fz="md"
          disabled={!hasFilters}
          style={{ backgroundColor: "transparent", opacity: hasFilters ? 1 : 0.4 }}
          onClick={() => setDraft(EMPTY_SPOT_FILTERS)}
        >
          Clear all
        </Button>
        <Button
          flex={1}
          size="lg"
          radius="sm"
          fz="md"
          fw={900}
          autoContrast
          disabled={matchCount === 0}
          onClick={() => onApply(draft)}
        >
          {matchCount === 0
            ? "No spots match"
            : `Show ${matchCount} ${matchCount === 1 ? "spot" : "spots"}`}
        </Button>
      </Group>
    </>
  );
}

// A row of options where exactly one is on, like Status. A null option means "any" and is
// labelled more quietly.
function FilterSegments<Value>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const theme = useMantineTheme();

  return (
    <SimpleGrid
      cols={options.length}
      spacing={4}
      p={4}
      style={{
        borderRadius: 10,
        backgroundColor: theme.colors.teal[5],
        border: `1px solid ${theme.colors.teal[4]}`,
      }}
    >
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <UnstyledButton
            key={option.label}
            aria-pressed={isOn}
            onClick={() => onChange(option.value)}
            h={40}
            fz="sm"
            fw={isOn ? 900 : 700}
            ta="center"
            style={{
              borderRadius: 7,
              backgroundColor: isOn ? theme.colors.amber[5] : "transparent",
              color: isOn
                ? theme.colors.teal[9]
                : option.value === null
                  ? theme.colors.teal[1]
                  : theme.colors.teal[0],
            }}
          >
            {option.label}
          </UnstyledButton>
        );
      })}
    </SimpleGrid>
  );
}

function FilterSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box component="fieldset" m={0} p={0} style={{ border: 0 }}>
      <Text
        component="legend"
        fz={12}
        fw={900}
        c="teal.1"
        pb={10}
        style={{ letterSpacing: "0.08em" }}
      >
        {label.toUpperCase()}
      </Text>
      {children}
    </Box>
  );
}
