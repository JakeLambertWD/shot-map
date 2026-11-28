import { Box } from "@mantine/core";
import type { Metadata } from "next";
import { ShortlistSpots } from "@/app/shortlist/components/ShortlistSpots";

export const metadata: Metadata = {
  title: "Today",
  description: "The spots to shoot today, in order.",
};

export default function TodayPage() {
  return (
    <Box component="main" display="block" p={0}>
      <ShortlistSpots list="today" />
    </Box>
  );
}
