import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statique : Cloudflare sert le dossier out/ sans serveur Next.
  output: "export",
};

export default nextConfig;
