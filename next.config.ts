import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Les fichiers du dossier sources/ sont lus au moment de la question.
  // Cette ligne garantit que Vercel les embarque avec la fonction serveur.
  outputFileTracingIncludes: {
    "/api/ask": ["./sources/**/*"],
  },
};

export default nextConfig;
