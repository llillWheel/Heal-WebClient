import { useCallback, useEffect, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent } from "react"
import type { FitMode, Point, Size, Viewport } from "@/features/viewer/types"
import {
  INITIAL_VIEWPORT,
  ZOOM_STEP,
  fitToContainer,
  panBy,
  rotateBy,
  toTransform,
  zoomAt,
} from "@/features/viewer/lib/viewport"

/**
 * Owns viewport state and every gesture that mutates it.
 *
 * Sizes live in refs, not state: they are read inside event handlers and a
 * ResizeObserver, so holding them in state would either stale the closures or
 * rebuild every callback on each resize frame.
 */
export function useImageViewport(defaultFit: FitMode = "width") {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const imageSizeRef = useRef<Size | null>(null)
  const containerSizeRef = useRef<Size | null>(null)
  const fitModeRef = useRef<FitMode>(defaultFit)

  /** Live pointers keyed by pointerId: one entry pans, two pinch. */
  const pointersRef = useRef(new Map<number, Point>())
  const pinchDistanceRef = useRef<number | null>(null)

  const [viewport, setViewport] = useState<Viewport>(INITIAL_VIEWPORT)
  const [fitMode, setFitModeState] = useState<FitMode>(defaultFit)
  const [isDragging, setIsDragging] = useState(false)

  /** Client coords → offsets from the container centre, the space `zoomAt`
   *  expects because transform-origin is centre. */
  const toAnchor = useCallback((clientX: number, clientY: number): Point => {
    const element = containerRef.current
    if (!element) return { x: 0, y: 0 }

    const rect = element.getBoundingClientRect()
    return {
      x: clientX - rect.left - rect.width / 2,
      y: clientY - rect.top - rect.height / 2,
    }
  }, [])

  const applyFit = useCallback((mode?: FitMode) => {
    const image = imageSizeRef.current
    const container = containerSizeRef.current
    if (!image || !container) return

    const nextMode = mode ?? fitModeRef.current
    fitModeRef.current = nextMode
    setFitModeState(nextMode)
    setViewport((current) =>
      fitToContainer(image, container, current.rotation, nextMode)
    )
  }, [])

  /** Fires on every src change, which is what resets pan and zoom between
   *  pages while preserving rotation — if someone rotated because the scan
   *  was sideways, page 2 should stay rotated. */
  const handleImageLoad = useCallback(
    (image: HTMLImageElement) => {
      imageSizeRef.current = {
        width: image.naturalWidth,
        height: image.naturalHeight,
      }
      applyFit()
    },
    [applyFit]
  )

  // Track container size. Deliberately does NOT re-fit on resize: yanking the
  // view while someone is reading a dosage is worse than a slightly off fit.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const isFirst = containerSizeRef.current === null
      containerSizeRef.current = { width, height }
      if (isFirst) applyFit()
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [applyFit])

  // React registers wheel listeners passively, so preventDefault() inside an
  // onWheel prop will not reliably stop the page scrolling. Attach by hand.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()

      // Trackpad pinch arrives as wheel + ctrlKey with much larger deltas, so
      // it needs its own sensitivity or it feels twitchy.
      const intensity = event.ctrlKey ? 0.01 : 0.002

      // exp() rather than a linear step keeps zoom velocity constant: two
      // notches always multiply scale by the same ratio, at any zoom level.
      setViewport((current) =>
        zoomAt(
          current,
          toAnchor(event.clientX, event.clientY),
          Math.exp(-event.deltaY * intensity)
        )
      )
    }

    element.addEventListener("wheel", handleWheel, { passive: false })
    return () => element.removeEventListener("wheel", handleWheel)
  }, [toAnchor])

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      // Keeps the drag alive when the pointer leaves the element or window.
      event.currentTarget.setPointerCapture(event.pointerId)
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      })
      pinchDistanceRef.current = null
      setIsDragging(true)
    },
    []
  )

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const pointers = pointersRef.current
      const previous = pointers.get(event.pointerId)
      if (!previous) return

      const current = { x: event.clientX, y: event.clientY }
      pointers.set(event.pointerId, current)

      if (pointers.size === 1) {
        setViewport((state) =>
          panBy(state, {
            x: current.x - previous.x,
            y: current.y - previous.y,
          })
        )
        return
      }

      if (pointers.size === 2) {
        const [first, second] = Array.from(pointers.values())
        const distance = Math.hypot(first.x - second.x, first.y - second.y)
        const last = pinchDistanceRef.current

        if (last !== null && last > 0) {
          const anchor = toAnchor(
            (first.x + second.x) / 2,
            (first.y + second.y) / 2
          )
          setViewport((state) => zoomAt(state, anchor, distance / last))
        }

        pinchDistanceRef.current = distance
      }
    },
    [toAnchor]
  )

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(event.pointerId)
      // Reset so lifting one finger mid-pinch doesn't jump the next frame.
      pinchDistanceRef.current = null
      if (pointersRef.current.size === 0) setIsDragging(false)
    },
    []
  )

  const zoomByStep = useCallback((direction: 1 | -1) => {
    setViewport((state) =>
      zoomAt(state, { x: 0, y: 0 }, direction === 1 ? ZOOM_STEP : 1 / ZOOM_STEP)
    )
  }, [])

  /** Rotation re-fits: after a quarter turn the previous scale almost never
   *  frames the page usefully. */
  const rotate = useCallback((degrees: 90 | -90) => {
    setViewport((state) => {
      const rotated = rotateBy(state, degrees)
      const image = imageSizeRef.current
      const container = containerSizeRef.current
      if (!image || !container) return rotated
      return fitToContainer(image, container, rotated.rotation, fitModeRef.current)
    })
  }, [])

  return {
    containerRef,
    viewport,
    fitMode,
    transform: toTransform(viewport),
    isDragging,
    handleImageLoad,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    zoomIn: () => zoomByStep(1),
    zoomOut: () => zoomByStep(-1),
    rotateClockwise: () => rotate(90),
    setFit: applyFit,
  }
}
