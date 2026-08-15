import { QueryCache, QueryClient } from "@tanstack/react-query"
import { ApiError } from "@/lib/api-client"

let handleUnauthorized: () => void = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  handleUnauthorized = handler
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.isUnauthorized) handleUnauthorized()
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Patient data should not sit in memory indefinitely on a shared
      // dispensary machine.
      gcTime: 5 * 60_000,
      retry: (failureCount, error) =>
        error instanceof ApiError && error.isClientError ? false : failureCount < 2,
    },
  },
})
