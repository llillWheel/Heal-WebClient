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
import { useCopy } from "@/i18n/use-translation"
import type { OrderFilters, OrderLane } from "@/features/orders"
import { AppSidebar } from "@/components/app-sidebar"

type OrdersSearch = OrderFilters & { orderId?: string }

export const Route = createFileRoute("/app/orders")({
  /** Hand-written rather than pulling in a schema library for four fields.
   *  Anything unrecognised is dropped, so a hand-edited URL cannot inject a
   *  bogus lane into the query key. */
  validateSearch: (search: Record<string, unknown>): OrdersSearch => {
    const page = Number(search.page)
    return {
      lane: isOrderLane(search.lane) ? search.lane : ORDER_LANE.all,
      search: typeof search.search === "string" ? search.search : undefined,
      page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1,
      orderId: typeof search.orderId === "string" ? search.orderId : undefined,
    }
  },
  // Required, or the loader will not re-run when the search params change.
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

  const filters = { lane, search, page }
  const list = useSuspenseQuery(ordersQueries.list(filters))

  // Not suspense: the sheet opens instantly with the row's data already
  // known, and its own skeleton covers the rest. Suspending here would blank
  // the table you are still working from.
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
    <div className="flex min-h-dvh">
      {/* Navigation persists. The sheet covers the TABLE, never the app's
          chrome — replacing global nav with a list of patients is
          disorienting, and it was a rendering compromise that briefly became
          a design claim. */}
      <AppSidebar unreadCount={list.data.unreadCount} />

      <main className="flex min-w-0 flex-1">
        <div className={isSheetOpen ? "w-[132px] shrink-0 p-3.5" : "flex-1 p-3.5"}>
          {!isSheetOpen && (
            <>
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

        {isSheetOpen && detail.isLoading && (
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
    </div>
  )
}


