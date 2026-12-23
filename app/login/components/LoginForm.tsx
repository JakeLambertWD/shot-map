"use client";

import { api } from "@/app/providers";
import { Button, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { useState, type FormEvent } from "react";

type LoginFormProps = {
  // Where to go once signed in.
  nextPath: string;
};

export function LoginForm({ nextPath }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const {
    mutate: login,
    isPending,
    isSuccess,
    error,
  } = api.auth.login.useMutation({
    // A full page load, so nothing cached from a previous account is shown.
    onSuccess: () => window.location.assign(nextPath),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login({ username, password });
  }

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      w="100%"
      maw={360}
      p="lg"
      radius="lg"
      withBorder
    >
      <Stack gap="md">
        <Stack gap="xxs">
          <Title order={2}>ShotMap</Title>
          <Text fz="sm" c="dimmed">
            Sign in to see your spots.
          </Text>
        </Stack>
        <TextInput
          label="Username"
          value={username}
          onChange={(event) => setUsername(event.currentTarget.value)}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          size="md"
        />
        <PasswordInput
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
          autoComplete="current-password"
          required
          size="md"
        />
        {error && (
          <Text fz="sm" c="red.5" role="alert">
            {error.message}
          </Text>
        )}
        <Button type="submit" size="md" loading={isPending || isSuccess}>
          Sign in
        </Button>
      </Stack>
    </Paper>
  );
}
