import { HttpResponse, bypass, delay, http } from "msw"
import { API_BASE_URL } from "@/lib/api-client"
import { LANE_STATES, isOrderLane } from "@/features/orders/lib/order-status"
import { resolveTarget } from "@/features/orders/lib/order-transitions"
import { mockOrders } from "@/mocks/data/orders"
import type { Order } from "@/features/orders/types"
import type { TransitionName } from "@/features/orders/lib/order-transitions"

const SAMPLE_PAGE = "/samples/prescription-01.webp"
const PAGE_SIZE = 20

/** Derived from API_BASE_URL, the same constant the client uses, so handler
 *  URLs cannot drift when the base path changes. */
const url = (path: string) => `${API_BASE_URL}${path}`

/** Mutable so transitions persist across requests within a session — a mock
 *  that forgets makes the optimistic-update path impossible to exercise. */
const orders: Order[] = mockOrders.map((order) => ({ ...order }))

function toSummary(order: Order) {
  return {
    id: order.id,
    pharmacyReference: order.pharmacyReference,
    patientName: order.patient.name,
    state: order.state,
    submittedAt: order.submittedAt,
    expiresAt: order.expiresAt,
    unread: order.unread,
  }
}

function laneCounts(): Record<string, number> {
  const counts: Record<string, number> = { all: orders.length }
  for (const [lane, states] of Object.entries(LANE_STATES)) {
    if (states === null) continue
    counts[lane] = orders.filter((order) => states.includes(order.state)).length
  }
  return counts
}

export const orderHandlers = [
  http.get(url("/orders"), async ({ request }) => {
    // Latency on purpose: without it, loading and empty states never render
    // in development and ship untested.
    await delay(250)

    const params = new URL(request.url).searchParams
    const lane = params.get("lane") ?? "all"
    const search = params.get("search")?.toLowerCase()
    const page = Number(params.get("page") ?? 1)
    const states = isOrderLane(lane) ? LANE_STATES[lane] : null

    const matches = orders.filter((order) => {
      if (states && !states.includes(order.state)) return false
      if (search) {
        const haystack = `${order.patient.name} ${order.pharmacyReference ?? ""}`
        if (!haystack.toLowerCase().includes(search)) return false
      }
      return true
    })

    const start = (page - 1) * PAGE_SIZE

    return HttpResponse.json({
      items: matches.slice(start, start + PAGE_SIZE).map(toSummary),
      page,
      pageCount: Math.max(1, Math.ceil(matches.length / PAGE_SIZE)),
      total: matches.length,
      laneCounts: laneCounts(),
      unreadCount: orders.filter((order) => order.unread).length,
    })
  }),

  http.get(url("/orders/:orderId"), async ({ params }) => {
    await delay(200)
    const order = orders.find((candidate) => candidate.id === params.orderId)
    // 404 rather than 403 across the tenant boundary — 403 would confirm the
    // record exists. Mirrored here so client error paths match production.
    if (!order) return HttpResponse.json({ message: "Not found" }, { status: 404 })
    return HttpResponse.json(order)
  }),

  http.post(url("/orders/:orderId/transitions/:transition"), async ({ params }) => {
    await delay(300)

    const order = orders.find((candidate) => candidate.id === params.orderId)
    if (!order) return HttpResponse.json({ message: "Not found" }, { status: 404 })

    // The server re-validates against the same machine. The client's map is
    // for rendering; it is never the authorisation.
    const target = resolveTarget(order.state, params.transition as TransitionName)
    if (!target) {
      return HttpResponse.json(
        { message: `Cannot ${String(params.transition)} from ${order.state}` },
        { status: 409 }
      )
    }

    order.state = target
    order.history = [
      { id: `h${Date.now()}`, kind: String(params.transition), actor: "Sam", at: new Date().toISOString() },
      ...order.history,
    ]

    return HttpResponse.json(order)
  }),

  http.post(url("/orders/:orderId/read"), async ({ params }) => {
    const order = orders.find((candidate) => candidate.id === params.orderId)
    if (order) order.unread = false
    return new HttpResponse(null, { status: 204 })
  }),

  http.patch(url("/orders/:orderId/reference"), async ({ params, request }) => {
    await delay(200)
    const order = orders.find((candidate) => candidate.id === params.orderId)
    if (!order) return HttpResponse.json({ message: "Not found" }, { status: 404 })

    const body = (await request.json()) as { reference: string }
    order.pharmacyReference = body.reference || null
    return HttpResponse.json(order)
  }),

  http.post(url("/orders/:orderId/messages"), async ({ params }) => {
    await delay(400)
    const order = orders.find((candidate) => candidate.id === params.orderId)
    if (!order) return HttpResponse.json({ message: "Not found" }, { status: 404 })

    order.history = [
      { id: `h${Date.now()}`, kind: "messaged", actor: "Sam", at: new Date().toISOString() },
      ...order.history,
    ]
    return HttpResponse.json(order)
  }),

  http.get(url("/orders/:orderId/documents/:documentId/pages/:page"), async () => {
    await delay(350)

    // bypass() stops MSW intercepting its own fetch of the sample asset.
    const response = await fetch(bypass(SAMPLE_PAGE))
    if (!response.ok) {
      return HttpResponse.json(
        { message: `Missing sample asset at public${SAMPLE_PAGE}` },
        { status: 404 }
      )
    }

    return HttpResponse.arrayBuffer(await response.arrayBuffer(), {
      headers: {
        "Content-Type": "image/webp",
        // What the real endpoint should send: cacheable by the browser,
        // never by a shared cache.
        "Cache-Control": "private, max-age=300",
      },
    })
  }),
]
