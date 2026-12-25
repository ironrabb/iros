import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do not generate AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
