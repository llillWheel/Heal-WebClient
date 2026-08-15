import { formatTime, formatTimestamp } from "@/lib/format"
import { useCopy, interpolate } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/i18n/en"
import type { HistoryEntry } from "@/features/orders/types"

/**
 * Only the most recent entry is emphasised, and that's the whole rule — it
 * answers "what just happened", everything else is reference. A fade across
 * three entries looks intentional and stops meaning anything at thirty.
 */
export function OrderHistory({ entries }: { entries: HistoryEntry[] }) {
  const copy = useCopy()
  const historyCopy = copy.history as Record<string, string>

  return (
    <div className="border-t border-hairline pt-3">
      <p className="mb-2 text-xs text-ink-label">{copy.sheet.history}</p>

      <ol>
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            className={cn("text-xs leading-relaxed", index === 0 ? "text-ink" : "text-ink-muted")}
          >
            {describe(entry, historyCopy)} ·{" "}
            <span className="tnum">
              {index === 0 ? formatTime(entry.at) : formatTimestamp(entry.at)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Entries carry a `kind` rather than a server-rendered sentence, so history
 *  translates with the rest of the UI. Unknown kinds fall back to the raw key
 *  rather than throwing — a new backend event should not blank the panel. */
function describe(entry: HistoryEntry, historyCopy: Record<string, string>): string {
  const template = historyCopy[entry.kind]
  if (!template) return entry.kind
  return interpolate(template, { actor: entry.actor ?? "" })
}

export type { Dictionary }
