import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  applyTransition,
  markRead,
  savePharmacyReference,
  sendPatientMessage,
} from "@/features/orders/api/orders.api"
import { orderKeys } from "@/features/orders/api/orders.queries"
import { resolveTarget } from "@/features/orders/lib/order-transitions"
import type { Order, TransitionRequest } from "@/features/orders/types"

/**
 * Transitions are optimistic.
 *
 * The sheet stays open while staff click through states, so a round trip per
 * click would make a four-state sequence feel laggy. The cache is updated
 * immediately and rolled back on failure — the caller surfaces the error.
 */
export function useOrderTransition() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: applyTransition,

    onMutate: async ({ orderId, transition }: TransitionRequest) => {
      const key = orderKeys.detail(orderId)
      // Stop an in-flight refetch from overwriting the optimistic value.
      await queryClient.cancelQueries({ queryKey: key })

      const previous = queryClient.getQueryData<Order>(key)
      if (previous) {
        const target = resolveTarget(previous.state, transition)
        if (target) {
          queryClient.setQueryData<Order>(key, { ...previous, state: target })
        }
      }

      return { previous }
    },

    onError: (_error, { orderId }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(orderKeys.detail(orderId), context.previous)
      }
    },

    onSettled: (_data, _error, { orderId }) => {
      // Reconcile with the server's version of the order, and refresh lane
      // counts — a transition almost always moves the order between lanes.
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export function useMarkRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markRead,
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
  })
}

export function useSavePharmacyReference(orderId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reference: string) =>
      savePharmacyReference(orderId, reference),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(orderId), order)
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
    },
  })
}

export function useSendPatientMessage(orderId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (message: string) => sendPatientMessage(orderId, message),
    // Not optimistic: this leaves the building and lands on someone's phone.
    // Showing it as sent before the server confirms would be a lie.
    onSuccess: (order) =>
      queryClient.setQueryData(orderKeys.detail(orderId), order),
  })
}
