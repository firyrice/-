import React, { useState, useEffect } from 'react';
import { conversationsApi } from '../../api/conversations';

const Sidebar = ({ currentConversation, onSelectConversation, onNewConversation }) => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await conversationsApi.getAll();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        await conversationsApi.delete(id);
        await loadConversations();
        if (currentConversation?.id === id) {
          onSelectConversation(null);
        }
      } catch (error) {
        console.error('Failed to delete conversation:', error);
      }
    }
  };

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen">
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onNewConversation}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          + New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="text-center text-gray-400 py-4">Loading...</div>
        ) : conversations.length === 0 ? (
          <div className="text-center text-gray-400 py-4">No conversations yet</div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => onSelectConversation(conv)}
              className={`p-3 mb-2 rounded cursor-pointer transition group ${
                currentConversation?.id === conv.id
                  ? 'bg-gray-700'
                  : 'hover:bg-gray-800'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{conv.title}</div>
                  <div className="text-xs text-gray-400 mt-1">{conv.model_name}</div>
                </div>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  className="ml-2 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-700 text-xs text-gray-400">
        Gemini Multimodal Chat v1.0
      </div>
    </div>
  );
};

export default Sidebar;
