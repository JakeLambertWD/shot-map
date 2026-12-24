import { Box } from "@mantine/core";
import type { Metadata } from "next";
import { ShortlistSpots } from "@/app/shortlist/components/ShortlistSpots";

export const metadata: Metadata = {
  title: "Ready to shoot",
  description: "The spots to shoot in the near future, in order.",
};

export default function ReadyToShootPage() {
  return (
    <Box component="main" display="block" p={0}>
      <ShortlistSpots list="shortlist" />
    </Box>
  );
}
