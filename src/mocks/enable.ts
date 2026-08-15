/**
 * Two guards, deliberately.
 *
 * `import.meta.env.DEV` is statically replaced at build time, so in a
 * production build this reads `if (!false) return` and dead-code elimination
 * drops everything after it — including the dynamic import. MSW and every
 * fixture are removed from the bundle entirely. It is not disabled in
 * production; it isn't there.
 *
 * The env flag is the softer switch: point the dev server at a real backend
 * by editing .env.local rather than code.
 */
export async function enableMocking(): Promise<void> {
  if (!import.meta.env.DEV) return
  if (import.meta.env.VITE_ENABLE_MOCKS !== "true") return

  const { worker } = await import("@/mocks/browser")

  await worker.start({
    // `warn`, not `error`: the sample asset and Vite's own requests pass
    // through without being treated as failures, while a genuinely missing
    // handler is still loud.
    onUnhandledRequest: "warn",
    serviceWorker: { url: "/mockServiceWorker.js" },
  })
}
