import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from "lucide-react"
import { useCopy, interpolate } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { FitMode } from "@/features/viewer/types"

type ViewerToolbarProps = {
  scale: number
  fitMode: FitMode
  pageIndex: number
  pageCount: number
  onZoomIn: () => void
  onZoomOut: () => void
  onRotate: () => void
  onSetFit: (mode: FitMode) => void
  onPageChange: (index: number) => void
}

/** Toolbar sits ON the viewer surface, which is lighter than app chrome, so
 *  its controls use the light-on-dark scale rather than the theme's ink
 *  tokens. This is the one place that departs from them. */
const control = "text-[#d3d1c7] hover:text-white disabled:opacity-35"

export function ViewerToolbar({
  scale,
  fitMode,
  pageIndex,
  pageCount,
  onZoomIn,
  onZoomOut,
  onRotate,
  onSetFit,
  onPageChange,
}: ViewerToolbarProps) {
  const copy = useCopy()

  return (
    <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
      <button type="button" aria-label={copy.viewer.zoomOut} onClick={onZoomOut} className={control}>
        <ZoomOut className="size-4" />
      </button>

      {/* aria-live polite, not assertive: the value changes on every wheel
          tick and must not interrupt a screen reader mid-sentence. */}
      <span aria-live="polite" className="tnum w-11 text-center text-[11px] text-[#d3d1c7]">
        {Math.round(scale * 100)}%
      </span>

      <button type="button" aria-label={copy.viewer.zoomIn} onClick={onZoomIn} className={control}>
        <ZoomIn className="size-4" />
      </button>

      <button type="button" aria-label={copy.viewer.rotate} onClick={onRotate} className={control}>
        <RotateCw className="size-4" />
      </button>

      <button
        type="button"
        aria-label={copy.viewer.fitWidth}
        aria-pressed={fitMode === "width"}
        onClick={() => onSetFit("width")}
        className={cn(control, fitMode === "width" && "text-white")}
      >
        <Scan className="size-4" />
      </button>

      <button
        type="button"
        aria-label={copy.viewer.fitPage}
        aria-pressed={fitMode === "page"}
        onClick={() => onSetFit("page")}
        className={cn(control, fitMode === "page" && "text-white")}
      >
        <Maximize2 className="size-4" />
      </button>

      <div className="flex-1" />

      {pageCount > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous page"
            disabled={pageIndex === 0}
            onClick={() => onPageChange(pageIndex - 1)}
            className={control}
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="tnum text-[11px] text-[#888780]">
            {interpolate(copy.viewer.page, {
              current: pageIndex + 1,
              total: pageCount,
            })}
          </span>

          <button
            type="button"
            aria-label="Next page"
            disabled={pageIndex === pageCount - 1}
            onClick={() => onPageChange(pageIndex + 1)}
            className={control}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
