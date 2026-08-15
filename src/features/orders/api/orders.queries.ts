import { queryOptions } from "@tanstack/react-query"
import { fetchOrder, fetchOrders } from "@/features/orders/api/orders.api"
import type { OrderFilters } from "@/features/orders/types"

/** Hierarchical keys: invalidating `lists()` after a transition clears every
 *  lane without discarding cached detail views. */
export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (filters: OrderFilters) => [...orderKeys.lists(), filters] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
}

export const ordersQueries = {
  list: (filters: OrderFilters) =>
    queryOptions({
      queryKey: orderKeys.list(filters),
      queryFn: ({ signal }) => fetchOrders(filters, signal),
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: orderKeys.detail(id),
      queryFn: ({ signal }) => fetchOrder(id, signal),
    }),
}
