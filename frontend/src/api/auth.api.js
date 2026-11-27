import api, { unwrap } from './axios.js';

export const authApi = {
  register: async (payload) => unwrap(await api.post('/auth/register', payload)),
  login: async (payload) => unwrap(await api.post('/auth/login', payload)),
  me: async () => unwrap(await api.get('/auth/me')),
  publicProfile: async (id) => unwrap(await api.get(`/users/${id}`)),
  updateProfile: async (payload) => unwrap(await api.patch('/users/me', payload)),
  uploadAvatar: async (file) => {
    const body = new FormData();
    body.append('avatar', file);
    return unwrap(await api.post('/users/me/avatar', body));
  },
};
