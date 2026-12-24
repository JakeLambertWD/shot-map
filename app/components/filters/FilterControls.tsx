"use client";

import { Box, SimpleGrid, Text, UnstyledButton, useMantineTheme } from "@mantine/core";
import type { ReactNode } from "react";

type FilterChipProps = {
  label: string;
  emoji?: string;
  isOn: boolean;
  onToggle: () => void;
};

// A round option that can be on alongside others, like a kind of weather.
export function FilterChip({ label, emoji, isOn, onToggle }: FilterChipProps) {
  const theme = useMantineTheme();

  return (
    <UnstyledButton
      aria-pressed={isOn}
      onClick={onToggle}
      h={40}
      px={14}
      fz="sm"
      fw={isOn ? 900 : 700}
      bg={isOn ? "amber.5" : "teal.5"}
      c={isOn ? "teal.9" : "teal.0"}
      style={{
        border: `1px solid ${isOn ? theme.colors.amber[5] : theme.colors.teal[4]}`,
        borderRadius: 20,
        display: "flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {emoji && <span aria-hidden>{emoji}</span>}
      {label}
    </UnstyledButton>
  );
}

// A row of options where exactly one is on, like Reels. A null option means "any" and is
// labelled more quietly.
export function FilterSegments<Value>({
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

export function FilterSection({ label, children }: { label: string; children: ReactNode }) {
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
