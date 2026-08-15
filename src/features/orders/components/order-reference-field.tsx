import { useState } from "react"
import { useSavePharmacyReference } from "@/features/orders/api/orders.mutations"
import { useCopy } from "@/i18n/use-translation"

/** Explicit save rather than save-on-blur: this ties a Heal order to the
 *  pharmacy's own system, so a stray keystroke silently persisting is worse
 *  than one extra click. */
export function OrderReferenceField({
  orderId,
  reference,
}: {
  orderId: string
  reference: string | null
}) {
  const copy = useCopy()
  const [value, setValue] = useState(reference ?? "")
  const save = useSavePharmacyReference(orderId)
  const isDirty = value !== (reference ?? "")

  return (
    <div className="mb-3.5 border-t border-hairline pt-3">
      <label htmlFor="pharmacy-reference" className="mb-1.5 block text-xs text-ink-label">
        {copy.sheet.pharmacyReference}
      </label>

      <div className="flex gap-1.5">
        <input
          id="pharmacy-reference"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={copy.sheet.referencePlaceholder}
          className="tnum min-w-0 flex-1 rounded-control border border-hairline bg-field px-2 py-1.5 font-mono text-xs text-ink placeholder:text-ink-faint focus:outline-none focus:ring-1 focus:ring-ink-muted"
        />
        <button
          type="button"
          onClick={() => save.mutate(value)}
          disabled={!isDirty || save.isPending}
          className="rounded-control border border-hairline-strong px-2.5 py-1.5 text-xs text-ink-muted hover:text-ink disabled:opacity-40"
        >
          {save.isSuccess && !isDirty ? copy.action.saved : copy.action.save}
        </button>
      </div>
    </div>
  )
}
