"use client";

import { FilterChip, FilterSection, FilterSegments } from "@/app/components/filters/FilterControls";
import {
  formatWeatherLabel,
  getWeatherEmoji,
  REELS_FILTER_OPTIONS,
} from "@/app/components/filters/SpotFilters.constants";
import type { ListSpot } from "@/server/routers/spotLists";
import { Button, Drawer, Group, Stack, useMantineTheme } from "@mantine/core";
import {
  countShortlistFilters,
  EMPTY_SHORTLIST_FILTERS,
  FILMER_FILTER_OPTIONS,
  getLeaveOutOptions,
  matchesShortlistFilters,
  TIME_OF_DAY_TAGS,
  type ShortlistFilters,
} from "./ShortlistFilters.constants";

type ShortlistFilterSheetProps = {
  opened: boolean;
  onClose: () => void;
  filters: ShortlistFilters;
  onChange: (filters: ShortlistFilters) => void;
  spots: ListSpot[];
};

function toggle(tags: string[], tag: string) {
  return tags.includes(tag) ? tags.filter((value) => value !== tag) : [...tags, tag];
}

// Bottom sheet for narrowing Ready to shoot to what suits a shoot: when it is, and what to leave
// out. The list behind it changes with each tap.
export function ShortlistFilterSheet({
  opened,
  onClose,
  filters,
  onChange,
  spots,
}: ShortlistFilterSheetProps) {
  const theme = useMantineTheme();
  const leaveOutOptions = getLeaveOutOptions(spots, filters.leaveOut);
  const matchCount = spots.filter((spot) => matchesShortlistFilters(spot, filters)).length;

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
        header: { backgroundColor: theme.colors.teal[7] },
        title: {
          fontFamily: "var(--mantine-font-family-headings)",
          fontSize: 18,
          fontWeight: 600,
          color: theme.colors.teal[0],
        },
      }}
    >
      <Stack gap="lg" px="xs" pb="md">
        <FilterSection label="When are you shooting?">
          <Group gap={8}>
            {TIME_OF_DAY_TAGS.map((tag) => (
              <FilterChip
                key={tag}
                label={formatWeatherLabel(tag)}
                emoji={getWeatherEmoji(tag)}
                isOn={filters.times.includes(tag)}
                onToggle={() => onChange({ ...filters, times: toggle(filters.times, tag) })}
              />
            ))}
          </Group>
        </FilterSection>

        {leaveOutOptions.length > 0 && (
          <FilterSection label="Leave out">
            <Group gap={8}>
              {leaveOutOptions.map((tag) => (
                <FilterChip
                  key={tag}
                  label={formatWeatherLabel(tag)}
                  emoji={getWeatherEmoji(tag)}
                  isOn={filters.leaveOut.includes(tag)}
                  onToggle={() => onChange({ ...filters, leaveOut: toggle(filters.leaveOut, tag) })}
                />
              ))}
            </Group>
          </FilterSection>
        )}

        <FilterSection label="Reels">
          <FilterSegments<ShortlistFilters["hasReels"]>
            options={REELS_FILTER_OPTIONS}
            value={filters.hasReels}
            onChange={(hasReels) => onChange({ ...filters, hasReels })}
          />
        </FilterSection>

        <FilterSection label="Needs a filmer">
          <FilterSegments<ShortlistFilters["filmer"]>
            options={FILMER_FILTER_OPTIONS}
            value={filters.filmer}
            onChange={(filmer) => onChange({ ...filters, filmer })}
          />
        </FilterSection>

        <Group gap="sm" wrap="nowrap">
          <Button
            variant="outline"
            color={theme.colors.teal[3]}
            c="teal.0"
            size="lg"
            radius="sm"
            fz="md"
            disabled={countShortlistFilters(filters) === 0}
            onClick={() => onChange(EMPTY_SHORTLIST_FILTERS)}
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
            onClick={onClose}
          >
            {matchCount === 0
              ? "No spots match"
              : `Show ${matchCount} ${matchCount === 1 ? "spot" : "spots"}`}
          </Button>
        </Group>
      </Stack>
    </Drawer>
  );
}
