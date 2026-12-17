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
  // Leads (specs/leads.md, LEAD-30) : les anciennes adresses des écrans mobiles ouvrent la page,
  // fiche ouverte (bottom sheet au téléphone, panneau au bureau). `/leads/new` donne `?lead=new`,
  // la création. La modification s'ouvre en lecture : « Edit » est à un toucher.
  async redirects() {
    return [
      { source: "/leads/:id/edit", destination: "/leads?lead=:id", permanent: false },
      { source: "/leads/:id", destination: "/leads?lead=:id", permanent: false },
    ];
  },
};

export default nextConfig;
