import { HAPPY_PATH, orderProgress } from "@/features/orders/lib/order-status"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { OrderState } from "@/features/orders/lib/order-status"

/**
 * Orientation for someone new, invisible on their fiftieth shift — hairlines
 * rather than a card with labels.
 *
 * A linear strip cannot honestly draw a branch, so anything off the happy
 * path (illegible, unavailable, cancelled, expired) gets a line of text
 * instead of a misleading five-segment bar.
 */
export function OrderProgressStrip({ state }: { state: OrderState }) {
  const copy = useCopy()
  const progress = orderProgress(state)

  if (!progress) {
    return <p className="mb-3.5 text-xs text-ink-faint">{copy.sheet.branched}</p>
  }

  return (
    <div
      className="mb-3.5 flex gap-1"
      role="progressbar"
      aria-valuenow={progress.step}
      aria-valuemin={1}
      aria-valuemax={progress.total}
      aria-label={copy.state[state]}
    >
      {HAPPY_PATH.map((step, index) => (
        <span
          key={step}
          className={cn(
            "h-[3px] flex-1 rounded-full",
            index < progress.step ? "bg-ink" : "bg-viewer"
          )}
        />
      ))}
    </div>
  )
}
