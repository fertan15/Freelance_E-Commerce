import api, { unwrap } from './axios.js';

export const reviewApi = {
  create: async (payload) => unwrap(await api.post('/reviews', payload)),
  forFreelancer: async (id, params) => {
    const response = await api.get(`/reviews/freelancer/${id}`, { params });
    return { ...unwrap(response), meta: response.meta };
  },
};
