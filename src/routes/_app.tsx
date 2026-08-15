import { Outlet, createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { AppSidebar } from "@/components/app-sidebar"
import { ordersQueries } from "@/features/orders"

/**
 * Pathless layout route: the underscore means it adds no URL segment, so
 * `_app/orders/index.tsx` still resolves at `/orders`.
 *
 * Everything requiring a session nests under here. `/`, `/login` and
 * `/signup` stay outside it and render without app chrome.
 */
export const Route = createFileRoute("/_app")({
  component: AppLayout,
})

function AppLayout() {
  // Its own query, not a field on the orders list: the badge shows on every
  // authenticated page, so it must not depend on which lane or filter the
  // orders page happens to have. Cheap, and shares the cache when both mount.
  const unread = useQuery(ordersQueries.unreadCount())

  return (
    <div className="flex min-h-dvh">
      <AppSidebar unreadCount={unread.data?.count ?? 0} />
      <Outlet />
    </div>
  )
}
