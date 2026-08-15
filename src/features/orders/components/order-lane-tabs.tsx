import {
  LANE_ORDER,
  ORDER_LANE,
} from "@/features/orders/lib/order-status"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { OrderLane } from "@/features/orders/lib/order-status"

type OrderLaneTabsProps = {
  active: OrderLane
  counts: Record<string, number>
  onChange: (lane: OrderLane) => void
}

const LANE_COPY_KEY: Record<OrderLane, "all" | "new" | "inProgress" | "ready" | "issues" | "done"> = {
  all: "all",
  new: "new",
  in_progress: "inProgress",
  ready: "ready",
  issues: "issues",
  done: "done",
}

export function OrderLaneTabs({ active, counts, onChange }: OrderLaneTabsProps) {
  const copy = useCopy()

  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {LANE_ORDER.map((lane) => {
        const isActive = lane === active
        const count = counts[lane]
        const isIssues = lane === ORDER_LANE.issues

        return (
          <button
            key={lane}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(lane)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs transition-colors",
              isActive && "bg-ink text-canvas",
              !isActive && isIssues && "bg-attention-surface text-attention",
              !isActive && !isIssues && "bg-raised text-ink-muted hover:text-ink"
            )}
          >
            {copy.orders.lanes[LANE_COPY_KEY[lane]]}
            {/* Counts are plain numerals, never badge-shaped — the sidebar's
                filled pill means "unread", and reusing that shape here would
                make two different meanings look identical. */}
            {count !== undefined && count > 0 && (
              <span className={cn("tnum ml-2", isActive ? "opacity-55" : "text-ink-faint")}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
