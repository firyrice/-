import { useCallback } from 'react';

export const useSSE = () => {
  const sendMessage = useCallback((conversationId, messageData, callbacks) => {
    const { onUserMessage, onThinking, onChunk, onDone, onError } = callbacks;

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    const url = `${API_BASE_URL}/api/conversations/${conversationId}/messages/stream`;

    const params = new URLSearchParams({
      content: messageData.content,
    });

    if (messageData.file_ids && messageData.file_ids.length > 0) {
      messageData.file_ids.forEach(id => params.append('file_ids', id));
    }

    const eventSource = new EventSource(`${url}?${params.toString()}`);

    eventSource.addEventListener('user_message', (event) => {
      const data = JSON.parse(event.data);
      onUserMessage?.(data);
    });

    eventSource.addEventListener('thinking', (event) => {
      const data = JSON.parse(event.data);
      onThinking?.(data.content);
    });

    eventSource.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      onChunk?.(data.content);
    });

    eventSource.addEventListener('done', (event) => {
      const data = JSON.parse(event.data);
      onDone?.(data);
      eventSource.close();
    });

    eventSource.addEventListener('error', (event) => {
      const data = event.data ? JSON.parse(event.data) : { error: 'Connection error' };
      onError?.(data.error);
      eventSource.close();
    });

    eventSource.onerror = (error) => {
      onError?.('Connection failed');
      eventSource.close();
    };

    return eventSource;
  }, []);

  return { sendMessage };
};
