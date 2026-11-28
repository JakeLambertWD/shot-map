import { Box } from "@mantine/core";
import type { Metadata } from "next";
import { ShortlistSpots } from "./components/ShortlistSpots";

export const metadata: Metadata = {
  title: "Shortlist",
  description: "The spots to shoot in the near future, in order.",
};

export default function ShortlistPage() {
  return (
    <Box component="main" display="block" p={0}>
      <ShortlistSpots list="shortlist" />
    </Box>
  );
}
