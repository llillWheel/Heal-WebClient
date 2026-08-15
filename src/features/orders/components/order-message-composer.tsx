import { useState } from "react"
import { useSendPatientMessage } from "@/features/orders/api/orders.mutations"
import { useCopy } from "@/i18n/use-translation"

/**
 * This is NOT an internal note — it lands as a notification on the patient's
 * phone. Hence a composer with an explicit send rather than a log input, and
 * hence no optimistic update: showing it as sent before the server confirms
 * would be a lie about something that left the building.
 *
 * A successful send writes an entry into history, so the audit trail records
 * what was said and by whom.
 */
export function OrderMessageComposer({ orderId }: { orderId: string }) {
  const copy = useCopy()
  const [message, setMessage] = useState("")
  const send = useSendPatientMessage(orderId)

  const handleSend = () => {
    const trimmed = message.trim()
    if (trimmed.length === 0) return
    send.mutate(trimmed, { onSuccess: () => setMessage("") })
  }

  return (
    <div className="mb-3.5 border-t border-hairline pt-3">
      <label htmlFor="patient-message" className="mb-1.5 block text-xs text-ink-label">
        {copy.sheet.messagePatient}
      </label>

      <textarea
        id="patient-message"
        rows={2}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder={copy.sheet.messagePlaceholder}
        className="mb-1.5 w-full resize-none rounded-control border border-hairline bg-field px-2 py-1.5 text-xs text-ink placeholder:text-ink-faint focus:outline-none focus:ring-1 focus:ring-ink-muted"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSend}
          disabled={message.trim().length === 0 || send.isPending}
          className="rounded-control border border-hairline-strong px-2.5 py-1.5 text-xs text-ink-muted hover:text-ink disabled:opacity-40"
        >
          {copy.action.send}
        </button>

        {send.isSuccess && (
          <span role="status" className="text-xs text-ink-faint">
            {copy.sheet.messageSent}
          </span>
        )}
      </div>
    </div>
  )
}
