import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop Next from writing AGENTS.md / CLAUDE.md into the repo.
  agentRules: false,
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei", "@react-three/postprocessing"],
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
