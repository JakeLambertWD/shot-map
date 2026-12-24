import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the dev server be opened on a phone through a Cloudflare quick tunnel.
  allowedDevOrigins: ["*.trycloudflare.com"],
  // Hides the Next.js dev indicator; compile and runtime errors still show.
  devIndicators: false,
  // Old links and bookmarks still work: the map used to live at /maps in the portfolio.
  async redirects() {
    return [
      { source: "/maps", destination: "/", permanent: true },
      { source: "/maps/:path*", destination: "/:path*", permanent: true },
      // Ready to shoot used to be called Up next, then Shortlist.
      { source: "/up-next", destination: "/ready-to-shoot", permanent: true },
      { source: "/shortlist", destination: "/ready-to-shoot", permanent: true },
      // Captured used to be called Posts, at /upcoming.
      { source: "/upcoming", destination: "/captured", permanent: true },
    ];
  },
};

export default nextConfig;
