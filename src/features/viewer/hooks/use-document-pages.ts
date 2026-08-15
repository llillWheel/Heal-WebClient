import { useCallback, useEffect, useRef, useState } from "react"
import { ObjectUrlCache } from "@/features/viewer/lib/object-url-cache"
import type { PageLoader } from "@/features/viewer/types"

type PageState =
  | { status: "loading" }
  | { status: "ready"; objectUrl: string }
  | { status: "error" }

/**
 * Loads pages through an injected `PageLoader` and returns an object URL.
 *
 * Deliberately not TanStack Query: object URLs need deterministic revocation
 * and the query cache's gc timing is the wrong lifecycle to hang that on. A
 * blob revoked too late leaks; too early renders broken.
 */
export function useDocumentPages(
  pages: string[],
  pageIndex: number,
  loadPage: PageLoader
) {
  const cacheRef = useRef<ObjectUrlCache | null>(null)
  if (cacheRef.current === null) cacheRef.current = new ObjectUrlCache(6)
  const cache = cacheRef.current

  const [state, setState] = useState<PageState>({ status: "loading" })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => () => cache.clear(), [cache])

  const ensurePage = useCallback(
    async (src: string, signal: AbortSignal): Promise<string> => {
      const cached = cache.get(src)
      if (cached !== undefined) return cached

      const blob = await loadPage(src, signal)
      // The request may have aborted while the body was being read.
      if (signal.aborted) throw new DOMException("Aborted", "AbortError")

      return cache.set(src, URL.createObjectURL(blob))
    },
    [cache, loadPage]
  )

  useEffect(() => {
    const src = pages[pageIndex]
    if (src === undefined) return

    const cached = cache.get(src)
    if (cached !== undefined) {
      setState({ status: "ready", objectUrl: cached })
      return
    }

    const controller = new AbortController()
    setState({ status: "loading" })

    ensurePage(src, controller.signal)
      .then((objectUrl) => {
        if (!controller.signal.aborted) setState({ status: "ready", objectUrl })
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" })
      })

    return () => controller.abort()
  }, [pages, pageIndex, cache, ensurePage, attempt])

  // Warm the neighbours. Failures are swallowed on purpose: a broken page
  // nobody asked for should surface when they page to it, not before.
  useEffect(() => {
    const neighbours = [pages[pageIndex - 1], pages[pageIndex + 1]].filter(
      (src): src is string => src !== undefined
    )
    if (neighbours.length === 0) return

    const controller = new AbortController()
    for (const src of neighbours) {
      void ensurePage(src, controller.signal).catch(() => undefined)
    }

    return () => controller.abort()
  }, [pages, pageIndex, ensurePage])

  const retry = useCallback(() => setAttempt((count) => count + 1), [])

  return { state, retry }
}
