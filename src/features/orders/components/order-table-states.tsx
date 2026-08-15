import { useCopy } from "@/i18n/use-translation"

/** Placeholders match the resolved layout so nothing jumps when data lands.
 *  Opacity pulse rather than a gradient sweep: a sweep animates
 *  background-position, which repaints every frame; opacity composites. */
export function OrderTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" className="space-y-px">
      {Array.from({ length: rows }, (_unused, index) => (
        <div key={index} className="flex items-center gap-3 border-b border-hairline-faint px-1 py-3.5">
          <div className="w-3.5 shrink-0" />
          <div className="h-3 flex-1 animate-pulse rounded-sm bg-raised motion-reduce:animate-none" />
          <div className="h-3 w-24 animate-pulse rounded-sm bg-raised motion-reduce:animate-none" />
          <div className="h-4 w-20 animate-pulse rounded-full bg-raised motion-reduce:animate-none" />
          <div className="h-3 w-28 animate-pulse rounded-sm bg-raised motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}

/** An invitation, not an apology — no "Nothing here yet". */
export function OrderTableEmpty({ isFiltered }: { isFiltered: boolean }) {
  const copy = useCopy()

  if (isFiltered) {
    return (
      <p className="py-14 text-center text-sm text-ink-muted">
        {copy.orders.empty.filtered}
      </p>
    )
  }

  return (
    <div className="py-14 text-center">
      <p className="text-sm text-ink">{copy.orders.empty.title}</p>
      <p className="mt-1 text-sm text-ink-faint">{copy.orders.empty.body}</p>
    </div>
  )
}

export function OrderTableError({ onRetry }: { onRetry: () => void }) {
  const copy = useCopy()

  return (
    <div role="alert" className="py-14 text-center">
      <p className="text-sm text-ink">{copy.orders.error.title}</p>
      <p className="mt-1 text-sm text-ink-faint">{copy.orders.error.body}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-control border border-hairline-strong px-3 py-1.5 text-xs text-ink-muted hover:text-ink"
      >
        {copy.orders.error.retry}
      </button>
    </div>
  )
}
