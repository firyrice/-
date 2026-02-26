import apiClient from './client';

export const conversationsApi = {
  create: async (data) => {
    const response = await apiClient.post('/api/conversations', data);
    return response.data;
  },

  getAll: async () => {
    const response = await apiClient.get('/api/conversations');
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/conversations/${id}`);
    return response.data;
  },

  updateParameters: async (id, parameters) => {
    const response = await apiClient.patch(`/api/conversations/${id}`, parameters);
    return response.data;
  },

  delete: async (id) => {
    await apiClient.delete(`/api/conversations/${id}`);
  },
};
