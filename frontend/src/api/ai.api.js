import api, { unwrap } from './axios.js';

export const aiApi = {
  generateGig: async (payload) => unwrap(await api.post('/ai/generate-gig', payload)),
  generateJobBrief: async (payload) => unwrap(await api.post('/ai/generate-job-brief', payload)),
  match: async (payload) => unwrap(await api.post('/ai/match-recommendations', payload)),
  summarizeReviews: async (id) => unwrap(await api.post(`/ai/summarize-reviews/${id}`)),
};
