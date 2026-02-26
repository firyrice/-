import apiClient from './client';

export const messagesApi = {
  getAll: async (conversationId) => {
    const response = await apiClient.get(`/api/conversations/${conversationId}/messages`);
    return response.data;
  },

  sendStream: (conversationId, data) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    const url = `${API_BASE_URL}/api/conversations/${conversationId}/messages/stream`;

    const params = new URLSearchParams();
    params.append('content', data.content);
    if (data.file_ids && data.file_ids.length > 0) {
      data.file_ids.forEach(id => params.append('file_ids', id));
    }
    if (data.image_urls && data.image_urls.length > 0) {
      data.image_urls.forEach(url => params.append('image_urls', url));
    }

    return new EventSource(`${url}?${params.toString()}`);
  },

  clearAll: async (conversationId) => {
    const response = await apiClient.delete(`/api/conversations/${conversationId}/messages`);
    return response.data;
  },
};
