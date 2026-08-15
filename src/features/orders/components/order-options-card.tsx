import { useCopy } from "@/i18n/use-translation"
import { cn } from "@/lib/utils"
import type { PrescriptionOptions } from "@/features/orders/types"

/**
 * The one block that keeps a border.
 *
 * Options are a lookup under pressure — nobody reads them on the way in, they
 * come back to them when the shelf forces the question. So this needs an edge
 * to aim at, while everything else in the rail is separated by hairlines.
 *
 * Values are right-aligned so the eye runs down one column, and the
 * CONSTRAINING value is the louder one: permission is uneventful, refusal
 * changes what you do next. Contrast rather than hue, so the alarm colour
 * stays reserved for `illegible`.
 */
export function OrderOptionsCard({ options }: { options: PrescriptionOptions }) {
  const copy = useCopy()

  const rows = [
    { label: copy.sheet.generics, allowed: options.allowGenerics },
    { label: copy.sheet.substitutions, allowed: options.allowSubstitutions },
  ]

  return (
    <div className="mb-3.5 rounded-card border border-hairline-strong bg-raised px-3 py-2.5">
      <p className="mb-2 text-xs text-ink-label">{copy.sheet.options}</p>

      {rows.map((row) => (
        <div key={row.label} className="mb-1.5 flex items-baseline justify-between gap-3">
          <span className="text-sm text-ink-muted">{row.label}</span>
          <span className={cn("text-sm", row.allowed ? "text-ink-muted" : "font-medium text-ink")}>
            {row.allowed ? copy.sheet.allowed : copy.sheet.notAllowed}
          </span>
        </div>
      ))}

      {/* The patient note lives here, not at the bottom of the rail: "call
          before delivery" constrains fulfilment exactly like "no
          substitutions" does. One block answers everything the patient said. */}
      {options.patientNote && (
        <div className="mt-2 border-t border-hairline pt-2">
          <p className="mb-0.5 text-xs text-ink-label">{copy.sheet.patientNote}</p>
          <p className="text-sm leading-snug text-ink">{options.patientNote}</p>
        </div>
      )}
    </div>
  )
}
