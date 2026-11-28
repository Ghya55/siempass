import type { NextConfig } from "next";

// Navigation instantanée (decisions/2026-11-28-plan-performance-et-architecture.md, lot 1) : une
// coque par route, préchargée une fois par les liens visibles et gardée pour la session
// (`cacheComponents` + `partialPrefetching`). Chaque page rend son squelette tout de suite et lit
// ses données derrière `<Suspense>`. Conséquence : plus de `export const dynamic` dans les pages.
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Les packages `@siempass/*` sont livrés en TypeScript/CSS source, pas compilés :
  // c'est Next qui les transpile, comme le reste de l'app.
  transpilePackages: [
    "@siempass/db",
    "@siempass/feature-documentation-editor",
    "@siempass/feature-venue-page",
    "@siempass/site-header",
    "@siempass/tokens",
  ],
};

export default nextConfig;
