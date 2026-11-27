import api, { unwrap, unwrapList } from './axios.js';

export const jobApi = {
  list: async (params) => unwrapList(await api.get('/jobs', { params })),
  get: async (id) => unwrap(await api.get(`/jobs/${id}`)),
  create: async (payload) => unwrap(await api.post('/jobs', payload)),
  update: async (id, payload) => unwrap(await api.patch(`/jobs/${id}`, payload)),
  remove: async (id) => unwrap(await api.delete(`/jobs/${id}`)),
};
