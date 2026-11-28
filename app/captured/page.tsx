import { Box } from "@mantine/core";
import type { Metadata } from "next";
import { UpcomingPosts } from "./components/UpcomingPosts";

export const metadata: Metadata = {
  title: "Captured",
  description: "Carousels, photos and reels captured and waiting to be posted.",
};

export default function CapturedPage() {
  return (
    <Box component="main" display="block" p={0}>
      <UpcomingPosts />
    </Box>
  );
}
