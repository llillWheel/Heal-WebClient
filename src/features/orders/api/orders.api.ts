import { apiRequest, apiRequestBlob } from "@/lib/api-client"
import type {
  Order,
  OrderDocument,
  OrderFilters,
  OrderSummary,
  Paginated,
  TransitionRequest,
} from "@/features/orders/types"

/** Knows about HTTP and nothing about React. */

function toSearchParams(filters: OrderFilters): string {
  const params = new URLSearchParams()
  params.set("lane", filters.lane)
  params.set("page", String(filters.page))
  if (filters.search) params.set("search", filters.search)
  return params.toString()
}

export function fetchOrders(
  filters: OrderFilters,
  signal?: AbortSignal
): Promise<Paginated<OrderSummary>> {
  return apiRequest(`/orders?${toSearchParams(filters)}`, { signal })
}

export function fetchOrder(id: string, signal?: AbortSignal): Promise<Order> {
  return apiRequest(`/orders/${id}`, { signal })
}

/** One endpoint for every state change, named by transition rather than
 *  target state. The server re-validates against the same machine — the
 *  client's transitions map is for rendering, never for authorisation. */
export function applyTransition({
  orderId,
  transition,
}: TransitionRequest): Promise<Order> {
  return apiRequest(`/orders/${orderId}/transitions/${transition}`, {
    method: "POST",
  })
}

export function markRead(orderId: string): Promise<void> {
  return apiRequest(`/orders/${orderId}/read`, { method: "POST" })
}

export function savePharmacyReference(
  orderId: string,
  reference: string
): Promise<Order> {
  return apiRequest(`/orders/${orderId}/reference`, {
    method: "PATCH",
    body: { reference },
  })
}

export function sendPatientMessage(
  orderId: string,
  message: string
): Promise<Order> {
  return apiRequest(`/orders/${orderId}/messages`, {
    method: "POST",
    body: { message },
  })
}

/** Page paths for a document. No file extension — Content-Type says what the
 *  bytes are, and it keeps the route pattern unambiguous. */
export function documentPagePaths(
  orderId: string,
  document: OrderDocument
): string[] {
  return Array.from(
    { length: document.pageCount },
    (_unused, index) =>
      `/orders/${orderId}/documents/${document.id}/pages/${index + 1}`
  )
}

/** Matches the viewer's `PageLoader`. Module-level, so it is referentially
 *  stable across renders. */
export function loadDocumentPage(
  path: string,
  signal: AbortSignal
): Promise<Blob> {
  return apiRequestBlob(path, { signal })
}
