import { Mail, Phone } from "lucide-react"
import { useCopy, interpolate } from "@/i18n/use-translation"
import type { OrderPatient } from "@/features/orders/types"

/** Icons rather than "Email:" labels — monochrome glyphs inherit
 *  currentColor, scale with font-size and take an aria-label, none of which
 *  emoji do. Mail and phone are among the few genuinely unambiguous ones. */
export function OrderPatientPanel({ patient }: { patient: OrderPatient }) {
  const copy = useCopy()

  return (
    <div className="mb-3.5">
      <p className="mb-1.5 text-xs text-ink-label">{copy.sheet.userInformation}</p>
      <p className="mb-1.5 text-sm text-ink">
        {interpolate(copy.sheet.speaks, { language: patient.preferredLanguage })}
      </p>

      <a
        href={`mailto:${patient.email}`}
        className="mb-1 flex items-center gap-2 text-xs text-ink-muted hover:text-ink"
      >
        <Mail className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{patient.email}</span>
      </a>

      <a
        href={`tel:${patient.phone}`}
        className="flex items-center gap-2 text-xs text-ink-muted hover:text-ink"
      >
        <Phone className="size-4 shrink-0" aria-hidden="true" />
        <span className="tnum">{patient.phone}</span>
      </a>
    </div>
  )
}
