import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  // Resolves the `@/` alias from tsconfig.json, like Next does.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    // Behaviour past the WAI-ARIA pattern, as Vercel UI SDK tags it (Playwright's `tag` in e2e).
    tags: [{ name: "@enhancement", description: "behaviour past the WAI-ARIA pattern" }],
  },
})
