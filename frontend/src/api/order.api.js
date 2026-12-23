import api, { unwrap, unwrapList } from './axios.js';

export const orderApi = {
  create: async (payload) => unwrap(await api.post('/orders', payload)),
  list: async (params) => unwrapList(await api.get('/orders', { params })),
  get: async (id) => unwrap(await api.get(`/orders/${id}`)),
  accept: async (id) => unwrap(await api.patch(`/orders/${id}/accept`)),
  deliver: async (id, file, deliveryNote) => {
    const body = new FormData();
    body.append('file', file);
    if (deliveryNote) body.append('deliveryNote', deliveryNote);
    return unwrap(await api.post(`/orders/${id}/deliver`, body));
  },
  deliverableUrl: async (id) => unwrap(await api.get(`/orders/${id}/deliverable-url`)),
  complete: async (id) => unwrap(await api.patch(`/orders/${id}/complete`)),
  cancel: async (id) => unwrap(await api.patch(`/orders/${id}/cancel`)),
};
