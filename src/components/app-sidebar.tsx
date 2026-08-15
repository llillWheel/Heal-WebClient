import { Link } from "@tanstack/react-router"
import { Package, Settings } from "lucide-react"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"

/**
 * App chrome, rendered by the `_app` layout route rather than by any page.
 * Navigation is the one thing that should never move — replacing it with
 * page content (a list of patient names, say) is disorienting.
 */
export function AppSidebar({ unreadCount }: { unreadCount: number }) {
  const copy = useCopy()

  const linkClass =
    "flex items-center gap-2 rounded-control px-2 py-1.5 text-sm text-ink-muted hover:text-ink [&.active]:bg-raised [&.active]:text-ink"

  return (
    <nav className="w-[132px] shrink-0 border-r border-hairline px-2.5 py-3.5">
      <p className="mb-5 px-1.5 text-[15px] text-ink">Heal</p>

      <Link to="/orders" className={cn(linkClass, "mb-1")}>
        <Package className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">{copy.nav.orders}</span>
        {unreadCount > 0 && (
          // Filled pill means UNREAD. Lane counts elsewhere are plain
          // numerals so the two never read as the same thing.
          <span
            aria-label={`${unreadCount} ${copy.nav.unreadOrders}`}
            className="tnum rounded-full bg-ink px-1.5 text-[11px] text-canvas"
          >
            {unreadCount}
          </span>
        )}
      </Link>

      <Link to="/settings" className={linkClass}>
        <Settings className="size-4 shrink-0" aria-hidden="true" />
        <span>{copy.nav.settings}</span>
      </Link>
    </nav>
  )
}
