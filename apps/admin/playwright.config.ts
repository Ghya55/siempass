import { defineConfig } from "@playwright/test";

/* Tests de navigation du back-office (decisions/2026-11-28-plan-performance-et-architecture.md,
   lot 0). Build de production, faux Supabase local : ni base, ni compte, ni réseau.
   En local : `PW_CHANNEL=chrome npm run test:e2e -w @siempass/admin` (Chrome installé) ; en CI,
   Chromium est installé par le job. */
const PORT_APP = 3101;
const PORT_SUPABASE = 54399;
const ENV = {
  NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${PORT_SUPABASE}`,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  NEXT_TELEMETRY_DISABLED: "1",
  NO_PROXY: "localhost,127.0.0.1",
  no_proxy: "localhost,127.0.0.1",
};

export default defineConfig({
  testDir: "./e2e",
  /* Un seul faux Supabase, dont le délai est un réglage global : pas de tests en parallèle. */
  workers: 1,
  fullyParallel: false,
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI === undefined ? 0 : 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT_APP}`,
    ...(process.env.PW_CHANNEL === undefined ? {} : { channel: process.env.PW_CHANNEL }),
  },
  webServer: [
    {
      command: "node e2e/faux-supabase.mjs",
      url: `http://localhost:${PORT_SUPABASE}/auth/v1/.well-known/jwks.json`,
      env: { FAUX_SUPABASE_PORT: String(PORT_SUPABASE) },
      reuseExistingServer: process.env.CI === undefined,
    },
    {
      command: `next build && next start -p ${PORT_APP}`,
      url: `http://localhost:${PORT_APP}/login`,
      env: ENV,
      timeout: 180_000,
      reuseExistingServer: process.env.CI === undefined,
    },
  ],
});
