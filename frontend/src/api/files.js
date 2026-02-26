import apiClient from './client';

export const filesApi = {
  upload: async (files) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await apiClient.post('/api/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/api/files/${id}`);
    return response.data;
  },
};
