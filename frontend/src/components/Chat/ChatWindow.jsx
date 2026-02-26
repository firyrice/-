import React, { useState, useEffect } from 'react';
import { messagesApi } from '../../api/messages';
import { useSSE } from '../../hooks/useSSE';
import MessageList from './MessageList';
import FileUploader from '../FileUpload/FileUploader';
import ParametersPanel from './ParametersPanel';

const ChatWindow = ({ conversation, onConversationUpdate }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [imageUrls, setImageUrls] = useState([]);
  const [thinkingContent, setThinkingContent] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentConversation, setCurrentConversation] = useState(conversation);
  const { sendMessage } = useSSE();

  useEffect(() => {
    if (conversation) {
      setCurrentConversation(conversation);
      loadMessages();
    } else {
      setMessages([]);
    }
  }, [conversation]);

  const handleParametersUpdate = (updatedConversation) => {
    setCurrentConversation(updatedConversation);
    onConversationUpdate?.();
  };

  const loadMessages = async () => {
    if (!conversation) return;

    try {
      const data = await messagesApi.getAll(conversation.id);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleFilesUploaded = (files) => {
    setUploadedFiles([...uploadedFiles, ...files]);
  };

  const removeUploadedFile = (index) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const detectImageUrls = (text) => {
    // Detect base64 image URLs and regular image URLs
    const base64Regex = /data:image\/[a-zA-Z]+;base64,[A-Za-z0-9+/=]+/g;
    const urlRegex = /https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp|bmp|svg)/gi;

    const base64Urls = text.match(base64Regex) || [];
    const regularUrls = text.match(urlRegex) || [];

    return [...base64Urls, ...regularUrls];
  };

  const handleInputChange = (e) => {
    const text = e.target.value;
    setInput(text);

    // Auto-detect image URLs
    const urls = detectImageUrls(text);
    if (urls.length > 0) {
      setImageUrls(urls);
    } else if (imageUrls.length > 0) {
      setImageUrls([]);
    }
  };

  const removeImageUrl = (index) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls);

    // Remove URL from input text
    const urlToRemove = imageUrls[index];
    const newInput = input.replace(urlToRemove, '').trim();
    setInput(newInput);
  };

  const handleSend = async () => {
    if (!conversation || (!input.trim() && uploadedFiles.length === 0 && imageUrls.length === 0)) return;

    // Remove URLs from content if we're sending them separately
    let messageContent = input.trim();
    imageUrls.forEach(url => {
      messageContent = messageContent.replace(url, '');
    });
    messageContent = messageContent.trim() || (imageUrls.length > 0 || uploadedFiles.length > 0 ? '(Image)' : '');

    const fileIds = uploadedFiles.map(f => f.id);

    setInput('');
    setUploadedFiles([]);
    setImageUrls([]);
    setLoading(true);
    setThinkingContent('');
    setStreamingContent('');

    const messageData = {
      content: messageContent,
      file_ids: fileIds.length > 0 ? fileIds : undefined,
      image_urls: imageUrls.length > 0 ? imageUrls : undefined,
    };

    sendMessage(conversation.id, messageData, {
      onUserMessage: (data) => {
        setMessages(prev => [...prev, {
          id: data.id,
          role: 'user',
          content: messageContent,
          has_files: fileIds.length > 0 || imageUrls.length > 0,
          files: uploadedFiles,
          image_urls: imageUrls,
        }]);
      },
      onThinking: (chunk) => {
        setThinkingContent(prev => prev + chunk);
      },
      onChunk: (chunk) => {
        setStreamingContent(prev => prev + chunk);
      },
      onDone: (data) => {
        setMessages(prev => [...prev, {
          id: data.id,
          role: 'assistant',
          content: data.content,
          thinking_content: data.thinking_content || null,
          has_files: false,
        }]);
        setThinkingContent('');
        setStreamingContent('');
        setLoading(false);
        onConversationUpdate?.();
      },
      onError: (error) => {
        console.error('Stream error:', error);
        alert(`Error: ${error}`);
        setThinkingContent('');
        setStreamingContent('');
        setLoading(false);
      },
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearContext = async () => {
    if (!conversation) return;

    if (!window.confirm('确定要清除当前对话的所有消息吗？此操作不可撤销。')) {
      return;
    }

    try {
      await messagesApi.clearAll(conversation.id);
      setMessages([]);
      alert('对话上下文已清除');
    } catch (error) {
      console.error('Failed to clear messages:', error);
      alert('清除失败，请重试');
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <p className="text-xl mb-2">Welcome to Gemini Multimodal Chat</p>
          <p>Select a conversation or create a new one to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{conversation.title}</h2>
            <p className="text-sm text-gray-500">{conversation.model_name}</p>
          </div>
          <button
            onClick={handleClearContext}
            className="px-3 py-1.5 text-sm bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg transition font-medium"
            title="清除当前对话的所有消息"
          >
            🗑️ 清除上下文
          </button>
        </div>
      </div>

      {/* Parameters Panel */}
      <ParametersPanel
        conversation={currentConversation}
        onUpdate={handleParametersUpdate}
      />

      {/* Messages */}
      <MessageList
        messages={messages}
        thinkingContent={thinkingContent}
        streamingContent={streamingContent}
      />

      {/* File Upload */}
      <FileUploader onFilesUploaded={handleFilesUploaded} />

      {/* Uploaded Files Display */}
      {uploadedFiles.length > 0 && (
        <div className="border-t border-gray-200 bg-white p-4">
          <div className="text-sm font-medium text-gray-700 mb-2">
            Ready to send ({uploadedFiles.length} file(s)):
          </div>
          <div className="flex flex-wrap gap-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={file.id}
                className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded"
              >
                <span className="text-sm">
                  {file.file_type === 'image' ? '🖼️' : '🎥'} {file.file_name}
                </span>
                <button
                  onClick={() => removeUploadedFile(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detected Image URLs Display */}
      {imageUrls.length > 0 && (
        <div className="border-t border-gray-200 bg-white p-4">
          <div className="text-sm font-medium text-gray-700 mb-2">
            Detected image URLs ({imageUrls.length}):
          </div>
          <div className="flex flex-wrap gap-2">
            {imageUrls.map((url, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded max-w-md"
              >
                <span className="text-sm truncate">
                  🖼️ {url.startsWith('data:') ? 'Base64 Image' : url.split('/').pop()}
                </span>
                <button
                  onClick={() => removeImageUrl(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type your message or paste image URL (http://... or data:image/...)..."
            disabled={loading}
            className="flex-1 resize-none border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            rows="3"
          />
          <button
            onClick={handleSend}
            disabled={loading || (!input.trim() && uploadedFiles.length === 0 && imageUrls.length === 0)}
            className="px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
