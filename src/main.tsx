import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClientProvider } from "@tanstack/react-query"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import { queryClient, setUnauthorizedHandler } from "@/lib/query-client"
import { enableMocking } from "@/mocks/enable"
import { routeTree } from "@/routeTree.gen"
import "@fontsource-variable/inter/latin.css"
import "@/styles/theme.css"

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

setUnauthorizedHandler(() => {
  // Drop every cached response before leaving. On a shared dispensary
  // terminal, patient data must not survive into the next session.
  queryClient.clear()
  void router.navigate({ to: "/login", replace: true })
})

const rootElement = document.getElementById("root")
if (!rootElement) throw new Error("Missing #root element in index.html")

// Dark is the product, not a preference — set once here rather than through a
// theme toggle nobody in a dispensary will use.
document.documentElement.classList.add("dark")

// Awaited so the worker intercepts before the first request; otherwise the
// initial route loader races it and hits the network.
void enableMocking().then(() => {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>
  )
})
