import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Phones in the same Wi-Fi network may open the development server
  allowedDevOrigins: ["192.168.*.*"],
  // Do not generate AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
