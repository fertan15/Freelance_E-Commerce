import api, { unwrap, unwrapList } from './axios.js';

export const gigApi = {
  list: async (params) => unwrapList(await api.get('/gigs', { params })),
  get: async (id) => unwrap(await api.get(`/gigs/${id}`)),
  create: async (payload) => unwrap(await api.post('/gigs', payload)),
  update: async (id, payload) => unwrap(await api.patch(`/gigs/${id}`, payload)),
  remove: async (id) => unwrap(await api.delete(`/gigs/${id}`)),
  uploadThumbnail: async (id, file) => {
    const body = new FormData();
    body.append('thumbnail', file);
    return unwrap(await api.post(`/gigs/${id}/thumbnail`, body));
  },
};
