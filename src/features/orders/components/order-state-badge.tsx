import { ORDER_STATE_TONE } from "@/features/orders/lib/order-status"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { OrderState } from "@/features/orders/lib/order-status"

/**
 * Three tones, not nine. Terminal states get no pill at all — a finished
 * order wants nothing from you, and a filled red "Cancelled" chip was the
 * brightest thing on the deprecated screen.
 */
const TONE_CLASS = {
  live: "rounded-full border border-hairline-strong px-2.5 py-0.5 text-ink",
  attention:
    "rounded-full bg-attention-surface px-2.5 py-0.5 text-attention",
  terminal: "text-ink-faint",
} as const

export function OrderStateBadge({ state }: { state: OrderState }) {
  const copy = useCopy()

  return (
    <span className={cn("text-[11px] whitespace-nowrap", TONE_CLASS[ORDER_STATE_TONE[state]])}>
      {copy.state[state]}
    </span>
  )
}
