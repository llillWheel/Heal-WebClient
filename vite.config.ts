/// <reference types="vitest/config" />
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    // @testing-library/react needs a DOM. Without this, vitest runs in Node
    // and every component test fails on `document is not defined`.
    environment: "jsdom",
    // Starts and stops the MSW server around the suite. Without it, tests
    // hit the real network and `server.resetHandlers()` never runs.
    setupFiles: ["./src/test/setup.ts"],
    // Explicit imports of describe/it/expect rather than injected globals —
    // keeps `types` in tsconfig.app.json as-is.
    globals: false,
  },
})
