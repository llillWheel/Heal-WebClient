import { describe, expect, it } from "vitest"
import {
  INITIAL_VIEWPORT,
  MAX_SCALE,
  effectiveSize,
  fitToContainer,
  panBy,
  rotateBy,
  zoomAt,
} from "@/features/viewer/lib/viewport"

const A4 = { width: 2480, height: 3508 }
const pane = { width: 400, height: 600 }

describe("zoomAt", () => {
  it("holds the anchored point stationary", () => {
    const anchor = { x: 120, y: -60 }
    const before = { ...INITIAL_VIEWPORT, x: 30, y: 10 }
    const after = zoomAt(before, anchor, 2)

    const at = (v: typeof before) => ({
      x: (anchor.x - v.x) / v.scale,
      y: (anchor.y - v.y) / v.scale,
    })

    expect(at(after).x).toBeCloseTo(at(before).x)
    expect(at(after).y).toBeCloseTo(at(before).y)
  })

  it("does not drift once clamped at maximum scale", () => {
    const pinned = { ...INITIAL_VIEWPORT, scale: MAX_SCALE, x: 40, y: 40 }
    expect(zoomAt(pinned, { x: 100, y: 100 }, 4)).toEqual(pinned)
  })
})

describe("rotateBy", () => {
  it("wraps in both directions", () => {
    expect(rotateBy(INITIAL_VIEWPORT, -90).rotation).toBe(270)
    expect(rotateBy({ ...INITIAL_VIEWPORT, rotation: 270 }, 90).rotation).toBe(0)
  })
})

describe("effectiveSize", () => {
  it("swaps dimensions at a quarter turn", () => {
    expect(effectiveSize(A4, 90)).toEqual({ width: A4.height, height: A4.width })
    expect(effectiveSize(A4, 180)).toEqual(A4)
  })
})

describe("fitToContainer", () => {
  it("fit page shows the whole A4 sheet", () => {
    const fitted = fitToContainer(A4, pane, 0, "page")
    expect(A4.height * fitted.scale).toBeLessThanOrEqual(pane.height + 0.01)
    expect(A4.width * fitted.scale).toBeLessThanOrEqual(pane.width + 0.01)
  })

  it("fit width fills the pane horizontally", () => {
    const fitted = fitToContainer(A4, pane, 0, "width")
    expect(A4.width * fitted.scale).toBeCloseTo(pane.width)
  })

  it("fit width anchors the top edge, so the head of the scan is visible", () => {
    const fitted = fitToContainer(A4, pane, 0, "width")
    const scaledHeight = A4.height * fitted.scale
    // Positive y pushes the page down; the offset must place its top edge at
    // the pane's top rather than centring a tall page on its middle.
    expect(fitted.y).toBeCloseTo((scaledHeight - pane.height) / 2)
  })

  it("fit width accounts for the rotated dimension swap", () => {
    const fitted = fitToContainer(A4, pane, 90, "width")
    expect(A4.height * fitted.scale).toBeCloseTo(pane.width)
  })
})

describe("panBy", () => {
  it("adds screen-space deltas directly, at any rotation", () => {
    expect(panBy({ ...INITIAL_VIEWPORT, rotation: 90 }, { x: 5, y: -3 })).toMatchObject({
      x: 5,
      y: -3,
      rotation: 90,
    })
  })
})
