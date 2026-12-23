import { Center } from "@mantine/core";
import type { Metadata } from "next";
import { LoginForm } from "./components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to ShotMap.",
};

// Only sends people back to a page on this site, never to another one.
function safeNextPath(next: string | string[] | undefined) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <Center component="main" mih="100dvh" p="md">
      <LoginForm nextPath={safeNextPath(next)} />
    </Center>
  );
}
