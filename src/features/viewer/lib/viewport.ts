import type { FitMode, Point, Rotation, Size, Viewport } from "@/features/viewer/types"

export const MIN_SCALE = 0.1
export const MAX_SCALE = 8

/** Roughly two presses to double. */
export const ZOOM_STEP = 1.4

export const INITIAL_VIEWPORT: Viewport = { scale: 1, rotation: 0, x: 0, y: 0 }

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale))
}

/**
 * Order is load-bearing. CSS applies transforms right-to-left in the element's
 * local space: scale, then rotate, then translate. Because translate runs
 * LAST it operates in screen space, which is why a raw pointer delta can be
 * added straight onto x/y with no rotation correction (see `panBy`).
 *
 * Reorder this — e.g. `rotate() translate()` — and panning a rotated page
 * travels diagonally. Pair with `transform-origin: center center`.
 */
export function toTransform({ scale, rotation, x, y }: Viewport): string {
  return `translate(${x}px, ${y}px) rotate(${rotation}deg) scale(${scale})`
}

/**
 * Zoom while holding the image point beneath `anchor` stationary. `anchor` is
 * in CSS pixels relative to the container's CENTRE.
 *
 * Derivation: a screen position is `translate + R·S·image`. Holding it fixed
 * while S changes by ratio k gives `translate' = anchor - k·(anchor - translate)`.
 * The rotation term cancels, so this is correct at every rotation.
 */
export function zoomAt(viewport: Viewport, anchor: Point, factor: number): Viewport {
  const scale = clampScale(viewport.scale * factor)

  // Clamping may have absorbed the change; k must reflect what actually
  // happened or the page creeps while pinned at min/max zoom.
  const k = scale / viewport.scale

  return {
    ...viewport,
    scale,
    x: anchor.x - k * (anchor.x - viewport.x),
    y: anchor.y - k * (anchor.y - viewport.y),
  }
}

export function rotateBy(viewport: Viewport, degrees: 90 | -90): Viewport {
  // Double modulo: JS `%` keeps the sign of the dividend, so -90 % 360 is -90.
  const next = (((viewport.rotation + degrees) % 360) + 360) % 360
  return { ...viewport, rotation: next as Rotation }
}

export function panBy(viewport: Viewport, delta: Point): Viewport {
  return { ...viewport, x: viewport.x + delta.x, y: viewport.y + delta.y }
}

/** Dimensions as they appear on screen: swapped at a quarter turn. Without
 *  this a rotated portrait scan overflows on both edges. */
export function effectiveSize(image: Size, rotation: Rotation): Size {
  return rotation === 90 || rotation === 270
    ? { width: image.height, height: image.width }
    : image
}

/**
 * Fit the page into the container.
 *
 * `width` anchors the top edge rather than centring, so the head of the
 * prescription is what you see first — scrolling down is the natural next
 * move, and a centred tall page would open showing its middle.
 */
export function fitToContainer(
  image: Size,
  container: Size,
  rotation: Rotation,
  mode: FitMode
): Viewport {
  const effective = effectiveSize(image, rotation)

  if (effective.width === 0 || effective.height === 0) {
    return { ...INITIAL_VIEWPORT, rotation }
  }

  if (mode === "page") {
    const scale = clampScale(
      Math.min(
        container.width / effective.width,
        container.height / effective.height
      )
    )
    return { scale, rotation, x: 0, y: 0 }
  }

  const scale = clampScale(container.width / effective.width)
  const scaledHeight = effective.height * scale
  const overflow = Math.max(0, scaledHeight - container.height)

  return { scale, rotation, x: 0, y: overflow / 2 }
}
