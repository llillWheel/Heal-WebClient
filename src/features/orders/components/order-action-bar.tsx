import { useState } from "react"
import { Loader2 } from "lucide-react"
import { pharmacyActions } from "@/features/orders/lib/order-transitions"
import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { OrderState } from "@/features/orders/lib/order-status"
import type {
  Transition,
  TransitionName,
} from "@/features/orders/lib/order-transitions"

type OrderActionBarProps = {
  state: OrderState
  isPending: boolean
  onTransition: (name: TransitionName) => void
}

const ACTION_COPY_KEY: Record<string, keyof ReturnType<typeof useCopy>["action"]> = {
  approve: "approve",
  illegible: "illegible",
  prepare: "prepare",
  ready: "ready",
  collect: "collect",
  out_of_stock: "outOfStock",
  cancel: "cancel",
}

/**
 * Renders from the transitions map, never from hand-written conditionals.
 *
 * Actions that aren't legal simply DON'T EXIST rather than appearing
 * disabled — a greyed-out "Out of stock" on a ready order still implies it is
 * conceptually available, and disabled controls are low contrast with no
 * explanation on touch. `ready` has no out-of-stock transition, so the button
 * is absent there with no special-casing here.
 */
export function OrderActionBar({
  state,
  isPending,
  onTransition,
}: OrderActionBarProps) {
  const copy = useCopy()
  const [pendingConfirm, setPendingConfirm] = useState<TransitionName | null>(null)
  const actions = pharmacyActions(state)

  if (actions.length === 0) return null

  const handleClick = (transition: Transition) => {
    if (transition.confirm && pendingConfirm !== transition.name) {
      setPendingConfirm(transition.name)
      return
    }
    setPendingConfirm(null)
    onTransition(transition.name)
  }

  return (
    <div className="flex items-center gap-2 border-t border-hairline bg-[#111111] px-3.5 py-2.5">
      {pendingConfirm !== null && (
        <p className="flex-1 text-xs text-ink-muted">
          {copy.action[ACTION_COPY_KEY[pendingConfirm]]}? Click again to confirm.
        </p>
      )}
      {pendingConfirm === null && <div className="flex-1" />}

      {actions.map((transition) => {
        const isConfirming = pendingConfirm === transition.name
        const label = copy.action[ACTION_COPY_KEY[transition.name]]

        return (
          <button
            key={transition.name}
            type="button"
            disabled={isPending}
            onClick={() => handleClick(transition)}
            className={cn(
              "rounded-control px-3 py-1.5 text-sm transition-colors disabled:opacity-50",
              transition.intent === "advance" &&
                "bg-ink font-medium text-canvas hover:bg-white",
              transition.intent === "destructive" &&
                "border border-danger-border text-danger hover:bg-danger/10",
              transition.intent === "neutral" &&
                "border border-hairline-strong text-ink-muted hover:text-ink",
              isConfirming && "ring-1 ring-inset ring-current"
            )}
          >
            {isPending && transition.intent === "advance" ? (
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              label
            )}
          </button>
        )
      })}
    </div>
  )
}
