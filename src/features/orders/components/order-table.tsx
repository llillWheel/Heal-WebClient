import { OrderStateBadge } from "@/features/orders/components/order-state-badge"
import { OrderExpiry } from "@/features/orders/components/order-expiry"
import { isTerminal } from "@/features/orders/lib/order-status"
import { formatTimestamp } from "@/lib/format"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { OrderSummary } from "@/features/orders/types"

type OrderTableProps = {
  orders: OrderSummary[]
  selectedId: string | null
  /** When the sheet is open only the patient column stays visible, so you
   *  keep your place in the queue while scrolling. */
  compact?: boolean
  onSelect: (orderId: string) => void
}

export function OrderTable({
  orders,
  selectedId,
  compact = false,
  onSelect,
}: OrderTableProps) {
  const copy = useCopy()

  return (
    <div role="table" className="w-full">
      <div role="row" className="flex gap-3 border-b border-hairline px-1 pb-3">
        <div className="w-3.5 shrink-0" />
        <div role="columnheader" className="flex-1 text-xs text-ink-label">
          {copy.orders.columns.patient}
        </div>
        {!compact && (
          <>
            <div role="columnheader" className="w-24 text-xs text-ink-label">
              {copy.orders.columns.reference}
            </div>
            <div role="columnheader" className="w-28 text-xs text-ink-label">
              {copy.orders.columns.state}
            </div>
            <div role="columnheader" className="w-28 text-xs text-ink-label">
              {copy.orders.columns.submitted}
            </div>
          </>
        )}
      </div>

      {orders.map((order) => {
        const isSelected = order.id === selectedId
        const finished = isTerminal(order.state)

        return (
          <div
            role="row"
            key={order.id}
            className={cn(
              "flex items-center gap-3 border-b border-hairline-faint px-1",
              isSelected && "rounded-sm bg-panel"
            )}
          >
            <div className="w-3.5 shrink-0">
              {order.unread && (
                <span
                  className="block size-1.5 rounded-full bg-ink"
                  title={copy.orders.unread}
                />
              )}
            </div>

            {/* A button, not a row onClick: reachable by keyboard, and the
                whole row is the hit target rather than just the name. */}
            <button
              type="button"
              onClick={() => onSelect(order.id)}
              className="flex flex-1 items-center gap-3 py-3 text-left"
            >
              <span className={cn("flex-1 truncate text-sm", finished ? "text-ink-muted" : "text-ink")}>
                {order.patientName}
              </span>

              {!compact && (
                <>
                  <span className={cn("tnum w-24 truncate font-mono text-[11px]", finished ? "text-ink-faint" : "text-ink-muted")}>
                    {order.pharmacyReference ?? "—"}
                  </span>

                  <span className="w-28">
                    <OrderStateBadge state={order.state} />
                  </span>

                  <span className="w-28">
                    <span className={cn("tnum text-xs", finished ? "text-ink-faint" : "text-ink-muted")}>
                      {formatTimestamp(order.submittedAt)}
                    </span>
                    {order.expiresAt && <OrderExpiry expiresAt={order.expiresAt} />}
                  </span>
                </>
              )}
            </button>
          </div>
        )
      })}
    </div>
  )
}
