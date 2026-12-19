import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    // The old Threads-style prototype lived at /home; the masonry feed is now at /.
    return [{ source: "/home", destination: "/", permanent: false }];
  },
};

export default withNextIntl(nextConfig);
