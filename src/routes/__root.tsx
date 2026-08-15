import { Outlet, createRootRouteWithContext } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { DEFAULT_LOCALE, dictionaries } from "@/i18n/dictionary"
import { TranslationContext } from "@/i18n/use-translation"
import type { QueryClient } from "@tanstack/react-query"

/** Typing the context here is what lets every route loader reach the query
 *  client and prefetch before its component mounts. `createRootRoute` has no
 *  context, so loaders would have nothing to prefetch with. */
export type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

/**
 * No chrome here — the root wraps every page including /login and /signup,
 * which should not show app navigation. The authenticated shell lives in
 * `_app.tsx`.
 */
function RootLayout() {
  // Staff locale. Patients carry their own `preferredLanguage`, which is
  // displayed rather than applied — the pharmacist's UI stays in theirs.
  const locale = DEFAULT_LOCALE

  return (
    <TranslationContext.Provider
      value={{ locale, dictionary: dictionaries[locale] }}
    >
      <div className="min-h-dvh bg-canvas text-ink">
        <Outlet />

        {/* Dev only. `import.meta.env.DEV` is statically replaced at build
            time, so both devtools bundles are dropped from production. */}
        {import.meta.env.DEV && (
          <>
            <TanStackRouterDevtools position="bottom-right" />
            <ReactQueryDevtools buttonPosition="bottom-left" />
          </>
        )}
      </div>
    </TranslationContext.Provider>
  )
}
