import api, { unwrap } from './axios.js';

export const proposalApi = {
  submit: async (jobId, payload) => unwrap(await api.post(`/jobs/${jobId}/proposals`, payload)),
  forJob: async (jobId) => unwrap(await api.get(`/jobs/${jobId}/proposals`)),
  mine: async () => unwrap(await api.get('/proposals/me')),
  accept: async (id) => unwrap(await api.patch(`/proposals/${id}/accept`)),
  reject: async (id) => unwrap(await api.patch(`/proposals/${id}/reject`)),
  withdraw: async (id) => unwrap(await api.patch(`/proposals/${id}/withdraw`)),
};
