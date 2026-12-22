import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { availableParallelism } from "node:os";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      remoteBindings: false,
      miniflare: {
        bindings: {
          AUTH_MODE: "local",
          ACCESS_TEAM_DOMAIN: "",
          ACCESS_AUD: "",
        },
      },
      wrangler: { configPath: "./wrangler.jsonc" },
    }),
  ],
  test: {
    // Concurrent workerd startup can exhaust the first test's timeout.
    maxWorkers: Math.min(4, availableParallelism()),
    include: ["src/**/*.workers.test.ts"],
  },
});
