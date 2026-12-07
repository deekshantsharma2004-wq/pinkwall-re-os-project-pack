import { defineConfig } from "astro/config";

// RE OS Pilot — Pink Wall Group (Phase 1, single-client).
// Static build; data layer browser localStorage + Supabase-ready adapter (src/scripts/store.ts).
export default defineConfig({
  site: "https://re-os-pilot.vercel.app",
  build: { format: "directory" },
});
