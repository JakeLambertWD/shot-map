"use client";

import type { SpotSummary } from "@/server/routers/spots";
import { Button, Drawer, Group, Stack, useMantineTheme } from "@mantine/core";
import { useMemo, useState } from "react";
import { FilterChip, FilterSection, FilterSegments } from "./FilterControls";
import {
  countActiveFilters,
  EMPTY_SPOT_FILTERS,
  formatWeatherLabel,
  getWeatherEmoji,
  getWeatherFilterOptions,
  matchesSpotFilters,
  REELS_FILTER_OPTIONS,
  type SpotFilters,
} from "./SpotFilters.constants";

type SpotFilterSheetProps = {
  opened: boolean;
  onClose: () => void;
  filters: SpotFilters;
  onApply: (filters: SpotFilters) => void;
  spots: SpotSummary[];
};

// Bottom sheet for filtering the map by reels and weather.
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

  return (
    <>
      <Stack gap="lg" px="lg" pt="xs" pb="md">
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
              return (
                <FilterChip
                  key={tag}
                  label={formatWeatherLabel(tag)}
                  emoji={getWeatherEmoji(tag)}
                  isOn={draft.weather.includes(tag)}
                  onToggle={() => toggleWeather(tag)}
                />
              );
            })}
          </Group>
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
