// src/routes/_app/orders.tsx (or src/routes/app/orders.tsx)
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Search } from "lucide-react"
import {
  ORDER_LANE,
  OrderLaneTabs,
  OrderSheet,
  OrderTable,
  OrderTableEmpty,
  OrderTableError,
  OrderTableSkeleton,
  isOrderLane,
  ordersQueries,
  useMarkRead,
} from "@/features/orders"
import type { OrderFilters, OrderLane } from "@/features/orders"
import { useCopy } from "@/i18n/use-translation"

type OrdersSearch = OrderFilters & { orderId?: string }

export const Route = createFileRoute("/app/orders")({
  validateSearch: (search: Record<string, unknown>): OrdersSearch => {
    const page = Number(search.page)
    return {
      lane: isOrderLane(search.lane) ? search.lane : ORDER_LANE.all,
      search: typeof search.search === "string" ? search.search : undefined,
      page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1,
      orderId: typeof search.orderId === "string" ? search.orderId : undefined,
    }
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(
      ordersQueries.list({ lane: deps.lane, search: deps.search, page: deps.page })
    ),
  component: OrdersRoute,
})

function OrdersRoute() {
  const copy = useCopy()
  const { lane, search, page, orderId } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const markRead = useMarkRead()

  const list = useSuspenseQuery(ordersQueries.list({ lane, search, page }))

  const detail = useQuery({
    ...ordersQueries.detail(orderId ?? ""),
    enabled: Boolean(orderId),
  })

  const setSearch = (next: Partial<OrdersSearch>) => {
    void navigate({
      search: (current) => ({ ...current, ...next, page: next.page ?? 1 }),
      replace: true,
    })
  }

  const selectOrder = (id: string) => {
    setSearch({ orderId: id })
    markRead.mutate(id)
  }

  const isSheetOpen = Boolean(orderId)

  return (
    <main className="flex min-w-0 flex-1">
      <div className={isSheetOpen ? "w-[132px] shrink-0 p-3.5" : "flex-1 p-3.5"}>
        {!isSheetOpen && (
          <>
            <h1 className="mb-4 text-xl text-ink">{copy.orders.title}</h1>

            <label className="mb-4 flex items-center gap-2 rounded-control border border-hairline bg-panel px-2.5 py-2">
              <Search className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
              <input
                value={search ?? ""}
                onChange={(event) => setSearch({ search: event.target.value || undefined })}
                placeholder={copy.orders.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
              />
            </label>

            <div className="mb-6">
              <OrderLaneTabs
                active={lane as OrderLane}
                counts={list.data.laneCounts}
                onChange={(next) => setSearch({ lane: next })}
              />
            </div>
          </>
        )}

        {list.data.items.length === 0 ? (
          <OrderTableEmpty isFiltered={Boolean(search)} />
        ) : (
          <OrderTable
            orders={list.data.items}
            selectedId={orderId ?? null}
            compact={isSheetOpen}
            onSelect={selectOrder}
          />
        )}
      </div>

      {isSheetOpen && detail.data && (
        <OrderSheet
          order={detail.data}
          onClose={() => setSearch({ orderId: undefined })}
        />
      )}

      {isSheetOpen && detail.isPending && (
        <aside className="min-w-0 flex-1 border-l border-hairline-strong bg-panel p-3.5">
          <OrderTableSkeleton rows={3} />
        </aside>
      )}

      {isSheetOpen && detail.isError && (
        <aside className="min-w-0 flex-1 border-l border-hairline-strong bg-panel">
          <OrderTableError onRetry={() => void detail.refetch()} />
        </aside>
      )}
    </main>
  )
}