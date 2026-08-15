/** `erasableSyntaxOnly` forbids enums, so states are an `as const` object with
 *  the union derived from it. Values mirror the backend state machine. */
export const ORDER_STATE = {
  received: "received",
  illegible: "illegible",
  accepted: "accepted",
  preparing: "preparing",
  ready: "ready",
  collected: "collected",
  cancelled: "cancelled",
  unavailable: "unavailable",
  expired: "expired",
} as const

export type OrderState = (typeof ORDER_STATE)[keyof typeof ORDER_STATE]

/**
 * How a state should look, not what it is called.
 *
 * Three tones, not nine. Colour encodes category so it can carry information:
 *  - `live`      in flight, nothing is wrong — outlined pill, full contrast
 *  - `attention` the pharmacy is blocked — the ONLY use of amber
 *  - `terminal`  finished, wants nothing — no pill at all, muted text
 *
 * Mapping one shadcn Badge variant per state is what produces a rainbow that
 * has to be memorised. Don't.
 */
export type StateTone = "live" | "attention" | "terminal"

export const ORDER_STATE_TONE: Record<OrderState, StateTone> = {
  received: "live",
  illegible: "attention",
  accepted: "live",
  preparing: "live",
  ready: "live",
  collected: "terminal",
  cancelled: "terminal",
  unavailable: "attention",
  expired: "terminal",
}

export function isTerminal(state: OrderState): boolean {
  return ORDER_STATE_TONE[state] === "terminal"
}

/**
 * The happy path, used by the progress strip. Deliberately excludes every
 * branch — a linear strip cannot honestly draw `illegible` or a terminal, so
 * `orderProgress` returns null for those and the sheet shows a line of text
 * instead.
 */
export const HAPPY_PATH: OrderState[] = [
  ORDER_STATE.received,
  ORDER_STATE.accepted,
  ORDER_STATE.preparing,
  ORDER_STATE.ready,
  ORDER_STATE.collected,
]

export function orderProgress(
  state: OrderState
): { step: number; total: number } | null {
  const index = HAPPY_PATH.indexOf(state)
  return index === -1
    ? null
    : { step: index + 1, total: HAPPY_PATH.length }
}

/**
 * Lanes group states — nine states cannot be nine tabs. `issues` collects
 * everything where the pharmacy is blocked; `done` collects every terminal.
 */
export const ORDER_LANE = {
  all: "all",
  new: "new",
  inProgress: "in_progress",
  ready: "ready",
  issues: "issues",
  done: "done",
} as const

export type OrderLane = (typeof ORDER_LANE)[keyof typeof ORDER_LANE]

export const LANE_STATES: Record<OrderLane, OrderState[] | null> = {
  all: null,
  new: [ORDER_STATE.received],
  in_progress: [ORDER_STATE.accepted, ORDER_STATE.preparing],
  ready: [ORDER_STATE.ready],
  issues: [ORDER_STATE.illegible, ORDER_STATE.unavailable],
  done: [ORDER_STATE.collected, ORDER_STATE.cancelled, ORDER_STATE.expired],
}

export const LANE_ORDER: OrderLane[] = [
  ORDER_LANE.all,
  ORDER_LANE.new,
  ORDER_LANE.inProgress,
  ORDER_LANE.ready,
  ORDER_LANE.issues,
  ORDER_LANE.done,
]

export function isOrderLane(value: unknown): value is OrderLane {
  return (
    typeof value === "string" &&
    (Object.values(ORDER_LANE) as string[]).includes(value)
  )
}
