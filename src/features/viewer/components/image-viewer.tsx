import { useCallback, useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { useImageViewport } from "@/features/viewer/hooks/use-image-viewport"
import { useDocumentPages } from "@/features/viewer/hooks/use-document-pages"
import { ViewerToolbar } from "@/features/viewer/components/viewer-toolbar"
import { useCopy, interpolate } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { FitMode, PageLoader } from "@/features/viewer/types"

type ImageViewerProps = {
  /** Page identifiers passed straight back to `loadPage`. These are API
   *  paths, not <img> srcs — the viewer never puts them in the DOM. */
  pages: string[]
  loadPage: PageLoader
  documentLabel: string
  defaultFit?: FitMode
  className?: string
}

export function ImageViewer({
  pages,
  loadPage,
  documentLabel,
  defaultFit = "width",
  className,
}: ImageViewerProps) {
  const copy = useCopy()
  const [pageIndex, setPageIndex] = useState(0)
  const { state, retry } = useDocumentPages(pages, pageIndex, loadPage)
  const viewport = useImageViewport(defaultFit)

  // Hold the last rendered page so paging doesn't flash empty while the next
  // one loads — the spinner overlays it instead.
  const [displayedUrl, setDisplayedUrl] = useState<string | null>(null)
  useEffect(() => {
    if (state.status === "ready") setDisplayedUrl(state.objectUrl)
  }, [state])

  const goToPage = useCallback(
    (index: number) =>
      setPageIndex(Math.min(pages.length - 1, Math.max(0, index))),
    [pages.length]
  )

  if (pages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-ink-faint">
        {copy.sheet.noDocuments}
      </div>
    )
  }

  return (
    <div className={cn("flex h-full flex-col bg-viewer", className)}>
      <ViewerToolbar
        scale={viewport.viewport.scale}
        fitMode={viewport.fitMode}
        pageIndex={pageIndex}
        pageCount={pages.length}
        onZoomIn={viewport.zoomIn}
        onZoomOut={viewport.zoomOut}
        onRotate={viewport.rotateClockwise}
        onSetFit={viewport.setFit}
        onPageChange={goToPage}
      />

      <div
        ref={viewport.containerRef}
        // touch-none is required or the browser steals pinch. tabIndex plus a
        // focus ring because zoom and rotate are otherwise unreachable by
        // keyboard.
        tabIndex={0}
        role="group"
        aria-label={documentLabel}
        aria-busy={state.status === "loading"}
        className={cn(
          "relative flex flex-1 touch-none items-start justify-center overflow-hidden",
          "overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40",
          viewport.isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
        onPointerDown={viewport.handlePointerDown}
        onPointerMove={viewport.handlePointerMove}
        onPointerUp={viewport.handlePointerUp}
        onPointerCancel={viewport.handlePointerUp}
      >
        {displayedUrl !== null && (
          <img
            // Keying by object URL remounts the element per page, so a stale
            // bitmap never shows at the new page's transform.
            key={displayedUrl}
            src={displayedUrl}
            alt={interpolate(copy.viewer.page, {
              current: pageIndex + 1,
              total: pages.length,
            })}
            // Blocks the native image-drag ghost hijacking the gesture.
            draggable={false}
            decoding="async"
            fetchPriority="high"
            onLoad={(event) => viewport.handleImageLoad(event.currentTarget)}
            style={{ transform: viewport.transform }}
            // max-w-none overrides any global image reset that would fight the
            // scale. No will-change: it permanently reserves a compositor
            // layer, and transforms already promote during animation.
            className={cn(
              "max-w-none origin-center select-none",
              state.status === "loading" && "opacity-40"
            )}
          />
        )}

        {state.status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="size-5 animate-spin text-white/70 motion-reduce:animate-none" aria-hidden="true" />
            <span className="sr-only">
              {interpolate(copy.viewer.loading, { current: pageIndex + 1 })}
            </span>
          </div>
        )}

        {state.status === "error" && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-viewer/95 p-6 text-center"
          >
            <p className="text-sm text-[#d3d1c7]">
              {interpolate(copy.viewer.failed, { current: pageIndex + 1 })}
            </p>
            <button
              type="button"
              onClick={retry}
              className="rounded-control border border-white/25 px-3 py-1.5 text-xs text-[#d3d1c7] hover:text-white"
            >
              {copy.action.retry}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
