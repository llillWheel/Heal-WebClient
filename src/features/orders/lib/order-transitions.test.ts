import { describe, expect, it } from "vitest"
import { ORDER_STATE } from "@/features/orders/lib/order-status"
import {
  TRANSITIONS,
  isTransitionAllowed,
  pharmacyActions,
  resolveTarget,
} from "@/features/orders/lib/order-transitions"

describe("pharmacyActions", () => {
  it("offers exactly one advancing action per live state", () => {
    for (const state of [
      ORDER_STATE.received,
      ORDER_STATE.accepted,
      ORDER_STATE.preparing,
      ORDER_STATE.ready,
    ]) {
      const advancing = pharmacyActions(state).filter((t) => t.intent === "advance")
      expect(advancing).toHaveLength(1)
    }
  })

  it("puts the advancing action last, so it renders rightmost and filled", () => {
    const actions = pharmacyActions(ORDER_STATE.preparing)
    expect(actions.at(-1)?.intent).toBe("advance")
  })

  it("never offers system or patient transitions as buttons", () => {
    for (const state of Object.values(ORDER_STATE)) {
      expect(pharmacyActions(state).every((t) => t.actor === "pharmacy")).toBe(true)
    }
    expect(pharmacyActions(ORDER_STATE.ready).map((t) => t.name)).not.toContain("expire")
    expect(pharmacyActions(ORDER_STATE.illegible).map((t) => t.name)).not.toContain("reupload")
  })

  it("offers nothing on terminal states", () => {
    for (const state of [
      ORDER_STATE.collected,
      ORDER_STATE.cancelled,
      ORDER_STATE.unavailable,
      ORDER_STATE.expired,
    ]) {
      expect(pharmacyActions(state)).toHaveLength(0)
    }
  })
})

describe("machine rules from the backend diagram", () => {
  it("does not allow out_of_stock once an order is ready", () => {
    expect(isTransitionAllowed(ORDER_STATE.ready, "out_of_stock")).toBe(false)
  })

  it("does not allow illegible once an order is ready", () => {
    expect(isTransitionAllowed(ORDER_STATE.ready, "illegible")).toBe(false)
  })

  it("allows illegible only from received", () => {
    const from = Object.values(ORDER_STATE).filter((state) =>
      isTransitionAllowed(state, "illegible")
    )
    expect(from).toEqual([ORDER_STATE.received])
  })

  it("allows cancel from every non-terminal state", () => {
    for (const state of [
      ORDER_STATE.received,
      ORDER_STATE.illegible,
      ORDER_STATE.accepted,
      ORDER_STATE.preparing,
      ORDER_STATE.ready,
    ]) {
      expect(isTransitionAllowed(state, "cancel")).toBe(true)
    }
  })

  it("resolves targets and rejects illegal ones", () => {
    expect(resolveTarget(ORDER_STATE.preparing, "ready")).toBe(ORDER_STATE.ready)
    expect(resolveTarget(ORDER_STATE.ready, "out_of_stock")).toBeNull()
  })

  it("marks every destructive or hard-to-undo transition as confirming", () => {
    for (const transitions of Object.values(TRANSITIONS)) {
      for (const transition of transitions) {
        if (transition.actor !== "pharmacy") continue
        if (transition.intent === "advance") continue
        expect(transition.confirm).toBe(true)
      }
    }
  })
})
