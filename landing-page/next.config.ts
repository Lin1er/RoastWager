import type { NextConfig } from "next";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://app-roast-wager.vercel.app";

// The landing took over the main domain from the app, so links people already
// shared (posts, explore, profile) are sent on to the app.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/post/:id", destination: `${appUrl}/post/:id`, permanent: false },
      { source: "/explore", destination: `${appUrl}/explore`, permanent: false },
      { source: "/profile", destination: `${appUrl}/profile`, permanent: false },
      { source: "/app", destination: appUrl, permanent: false },
    ];
  },
};

export default nextConfig;
