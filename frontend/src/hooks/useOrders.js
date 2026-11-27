import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { orderApi } from '../api/order.api.js';
import { reviewApi } from '../api/review.api.js';

export const orderKeys = {
  all: ['orders'],
  list: (params) => [...orderKeys.all, 'list', params],
  detail: (id) => [...orderKeys.all, 'detail', id],
};

export function useOrders(params) {
  return useQuery({ queryKey: orderKeys.list(params), queryFn: () => orderApi.list(params) });
}

export function useOrder(id) {
  return useQuery({ queryKey: orderKeys.detail(id), queryFn: () => orderApi.get(id), enabled: Boolean(id) });
}

export function useDeliverableUrl() {
  return useMutation({ mutationFn: orderApi.deliverableUrl });
}

export function useOrderMutations() {
  const client = useQueryClient();
  const refresh = () => {
    client.invalidateQueries({ queryKey: orderKeys.all });
    client.invalidateQueries({ queryKey: ['jobs'] });
  };
  const withToast = (mutation, success) => ({
    ...mutation,
    mutateAsync: async (...args) => {
      try {
        const result = await mutation.mutateAsync(...args);
        toast.success(success);
        return result;
      } catch (error) {
        toast.error(error.message);
        throw error;
      }
    },
  });
  return {
    createOrder: withToast(useMutation({ mutationFn: orderApi.create, onSuccess: refresh }), 'Order request sent.'),
    acceptOrder: withToast(useMutation({ mutationFn: orderApi.accept, onSuccess: refresh }), 'Order accepted.'),
    deliverOrder: withToast(useMutation({ mutationFn: ({ id, file, note }) => orderApi.deliver(id, file, note), onSuccess: refresh }), 'Deliverable submitted.'),
    completeOrder: withToast(useMutation({ mutationFn: orderApi.complete, onSuccess: refresh }), 'Order completed.'),
    cancelOrder: withToast(useMutation({ mutationFn: orderApi.cancel, onSuccess: refresh }), 'Order cancelled.'),
    createReview: withToast(useMutation({ mutationFn: reviewApi.create, onSuccess: refresh }), 'Thank you for your review.'),
  };
}
