import type { OrderState } from "@/features/orders/lib/order-status"
import type { TransitionName } from "@/features/orders/lib/order-transitions"

/** The scan. The backend converts the patient's upload to WebP and reports
 *  how many pages resulted; the client never sees a PDF. */
export type OrderDocument = {
  id: string
  label: string
  pageCount: number
}

/** Constraints the patient set at submission. Consulted on the way BACK —
 *  when the shelf forces the question — not on the way in. */
export type PrescriptionOptions = {
  allowGenerics: boolean
  allowSubstitutions: boolean
  patientNote: string | null
}

export type OrderPatient = {
  name: string
  email: string
  phone: string
  preferredLanguage: string
}

export type HistoryEntry = {
  id: string
  /** Matches a key in `copy.history`, so entries translate with the UI. */
  kind: string
  actor: string | null
  at: string
}

export type OrderSummary = {
  id: string
  /** Staff-entered, ties a Heal order to the pharmacy's own system. Absent
   *  until someone fills it in — hence nullable. */
  pharmacyReference: string | null
  patientName: string
  state: OrderState
  submittedAt: string
  /** Only ever set while `state === "ready"`. */
  expiresAt: string | null
  unread: boolean
}

export type Order = Omit<OrderSummary, "patientName"> & {
  patient: OrderPatient
  options: PrescriptionOptions
  documents: OrderDocument[]
  history: HistoryEntry[]
}

export type OrderFilters = {
  lane: string
  search?: string
  page: number
}

export type Paginated<T> = {
  items: T[]
  page: number
  pageCount: number
  total: number
  /** Per-lane counts, so the tabs are informative before you click them. */
  laneCounts: Record<string, number>
  unreadCount: number
}

export type TransitionRequest = {
  orderId: string
  transition: TransitionName
}
