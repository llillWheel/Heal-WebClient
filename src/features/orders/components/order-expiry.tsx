import { daysUntil } from "@/lib/format"
import { useCopy, interpolate } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"

/**
 * Expiry is a time fact, not a state, so it sits under the timestamp rather
 * than in the state cell — and it stays muted until it is actually near.
 * Colouring it amber from day one would claim it is the same category of
 * problem as a blocked order, which it isn't.
 */
export function OrderExpiry({ expiresAt }: { expiresAt: string }) {
  const copy = useCopy()
  const days = daysUntil(expiresAt)

  const label =
    days <= 0
      ? copy.orders.expiresToday
      : days === 1
        ? copy.orders.expiresTomorrow
        : interpolate(copy.orders.expiresIn, { count: days })

  return (
    <div className={cn("mt-0.5 text-[11px]", days <= 1 ? "text-attention" : "text-ink-faint")}>
      {label}
    </div>
  )
}
