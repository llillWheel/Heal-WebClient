import { useEffect } from "react"
import { X } from "lucide-react"
import { ImageViewer } from "@/features/viewer"
import {
  documentPagePaths,
  loadDocumentPage,
} from "@/features/orders/api/orders.api"
import { useOrderTransition } from "@/features/orders/api/orders.mutations"
import { OrderActionBar } from "@/features/orders/components/order-action-bar"
import { OrderHistory } from "@/features/orders/components/order-history"
import { OrderMessageComposer } from "@/features/orders/components/order-message-composer"
import { OrderOptionsCard } from "@/features/orders/components/order-options-card"
import { OrderPatientPanel } from "@/features/orders/components/order-patient-panel"
import { OrderProgressStrip } from "@/features/orders/components/order-progress-strip"
import { OrderReferenceField } from "@/features/orders/components/order-reference-field"
import { OrderStateBadge } from "@/features/orders/components/order-state-badge"
import { formatTimestamp } from "@/lib/format"
import { useCopy } from "@/i18n/use-translation"
import type { Order } from "@/features/orders/types"

type OrderSheetProps = {
  order: Order
  onClose: () => void
}

/**
 * Stays open across transitions. Staff frequently do the physical work first
 * and then click through several states in a row, so closing and reopening
 * between each would be actively annoying — which is why the transition
 * mutation is optimistic.
 */
export function OrderSheet({ order, onClose }: OrderSheetProps) {
  const copy = useCopy()
  const transition = useOrderTransition()
  const document = order.documents[0]

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <aside
      aria-label={order.patient.name}
      className="flex min-w-0 flex-1 flex-col border-l border-hairline-strong bg-panel"
    >
      <header className="flex items-center gap-2.5 border-b border-hairline px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] text-ink">{order.patient.name}</p>
          <p className="tnum truncate font-mono text-[11px] text-ink-faint">
            {order.pharmacyReference ?? "—"} · {formatTimestamp(order.submittedAt)}
          </p>
        </div>
        <OrderStateBadge state={order.state} />
        <button type="button" onClick={onClose} aria-label={copy.action.close} className="text-ink-muted hover:text-ink">
          <X className="size-4" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        {/*
          Fixed-width portrait column, not a flexible pane. Prescriptions are
          A4 (1:√2), so widening this only adds grey either side — the page
          should own the space, with padding as a hairline rather than a
          letterbox. On wider screens raise the cap here, not the rail.
        */}
        <div className="w-[clamp(260px,38%,420px)] shrink-0">
          {document ? (
            <ImageViewer
              key={document.id}
              pages={documentPagePaths(order.id, document)}
              loadPage={loadDocumentPage}
              documentLabel={document.label}
              defaultFit="width"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-viewer px-6 text-center text-sm text-ink-faint">
              {copy.sheet.noDocuments}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 overflow-y-auto border-l border-hairline p-3">
          <OrderProgressStrip state={order.state} />
          <OrderOptionsCard options={order.options} />
          <OrderPatientPanel patient={order.patient} />
          <OrderReferenceField orderId={order.id} reference={order.pharmacyReference} />
          <OrderMessageComposer orderId={order.id} />
          <OrderHistory entries={order.history} />
        </div>
      </div>

      {transition.isError && (
        <p role="alert" className="border-t border-danger-border bg-danger/10 px-3.5 py-2 text-xs text-danger">
          {copy.transitionError.body}
        </p>
      )}

      <OrderActionBar
        state={order.state}
        isPending={transition.isPending}
        onTransition={(name) =>
          transition.mutate({ orderId: order.id, transition: name })
        }
      />
    </aside>
  )
}
