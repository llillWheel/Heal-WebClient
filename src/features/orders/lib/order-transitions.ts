import { ORDER_STATE } from "@/features/orders/lib/order-status"
import type { OrderState } from "@/features/orders/lib/order-status"

/**
 * The state machine, as data.
 *
 * This is the single place that decides what is legal. The action bar renders
 * from it, the mutation validates against it, and the audit event hangs off
 * it. Nothing else in the codebase should contain a conditional about which
 * buttons a state gets — that is how "Out of stock" ends up offered on a
 * collected order.
 *
 * ACTORS matter. Only `pharmacy` transitions become buttons:
 *  - `patient` — :reupload happens in the patient's app
 *  - `system`  — :expire is a scheduled job
 * Rendering those as buttons would offer staff an action they cannot perform.
 */
export type TransitionActor = "pharmacy" | "patient" | "system"

/** Drives visual weight in the action bar. Exactly one `advance` per state,
 *  which is what guarantees a single filled button. */
export type TransitionIntent = "advance" | "neutral" | "destructive"

export type TransitionName =
  | "approve"
  | "illegible"
  | "prepare"
  | "ready"
  | "collect"
  | "out_of_stock"
  | "cancel"
  | "reupload"
  | "expire"

export type Transition = {
  name: TransitionName
  to: OrderState
  actor: TransitionActor
  intent: TransitionIntent
  /** Destructive or hard-to-undo transitions get a confirmation step. */
  confirm?: boolean
}

export const TRANSITIONS: Record<OrderState, Transition[]> = {
  received: [
    { name: "approve", to: ORDER_STATE.accepted, actor: "pharmacy", intent: "advance" },
    { name: "illegible", to: ORDER_STATE.illegible, actor: "pharmacy", intent: "neutral", confirm: true },
    { name: "out_of_stock", to: ORDER_STATE.unavailable, actor: "pharmacy", intent: "neutral", confirm: true },
    { name: "cancel", to: ORDER_STATE.cancelled, actor: "pharmacy", intent: "destructive", confirm: true },
  ],
  illegible: [
    { name: "reupload", to: ORDER_STATE.received, actor: "patient", intent: "advance" },
    { name: "cancel", to: ORDER_STATE.cancelled, actor: "pharmacy", intent: "destructive", confirm: true },
  ],
  accepted: [
    { name: "prepare", to: ORDER_STATE.preparing, actor: "pharmacy", intent: "advance" },
    { name: "out_of_stock", to: ORDER_STATE.unavailable, actor: "pharmacy", intent: "neutral", confirm: true },
    { name: "cancel", to: ORDER_STATE.cancelled, actor: "pharmacy", intent: "destructive", confirm: true },
  ],
  preparing: [
    { name: "ready", to: ORDER_STATE.ready, actor: "pharmacy", intent: "advance" },
    { name: "out_of_stock", to: ORDER_STATE.unavailable, actor: "pharmacy", intent: "neutral", confirm: true },
    { name: "cancel", to: ORDER_STATE.cancelled, actor: "pharmacy", intent: "destructive", confirm: true },
  ],
  // No :out_of_stock and no :illegible here — once an order is ready it has
  // been dispensed and the scan has been read. Because the bar renders from
  // this list, those buttons simply do not exist rather than being disabled.
  ready: [
    { name: "collect", to: ORDER_STATE.collected, actor: "pharmacy", intent: "advance" },
    { name: "expire", to: ORDER_STATE.expired, actor: "system", intent: "neutral" },
    { name: "cancel", to: ORDER_STATE.cancelled, actor: "pharmacy", intent: "destructive", confirm: true },
  ],
  collected: [],
  cancelled: [],
  unavailable: [],
  expired: [],
}

/** Buttons for a state: pharmacy-actionable transitions only, ordered so the
 *  advancing one lands last (rightmost, filled). */
export function pharmacyActions(state: OrderState): Transition[] {
  const weight: Record<TransitionIntent, number> = {
    neutral: 0,
    destructive: 1,
    advance: 2,
  }

  return TRANSITIONS[state]
    .filter((transition) => transition.actor === "pharmacy")
    .sort((a, b) => weight[a.intent] - weight[b.intent])
}

export function isTransitionAllowed(
  from: OrderState,
  name: TransitionName
): boolean {
  return TRANSITIONS[from].some(
    (transition) => transition.name === name && transition.actor === "pharmacy"
  )
}

export function resolveTarget(
  from: OrderState,
  name: TransitionName
): OrderState | null {
  return TRANSITIONS[from].find((t) => t.name === name)?.to ?? null
}
