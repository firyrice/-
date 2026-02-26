import apiClient from './client';

export const modelsApi = {
  getAll: async () => {
    const response = await apiClient.get('/api/models');
    return response.data;
  },
};
