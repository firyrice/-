import React, { useState, useEffect } from 'react';
import Sidebar from './components/Layout/Sidebar';
import ChatWindow from './components/Chat/ChatWindow';
import { conversationsApi } from './api/conversations';
import { modelsApi } from './api/models';

function App() {
  const [currentConversation, setCurrentConversation] = useState(null);
  const [availableModels, setAvailableModels] = useState([]);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const [newChatModel, setNewChatModel] = useState('');
  const [refreshSidebar, setRefreshSidebar] = useState(0);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const models = await modelsApi.getAll();
      setAvailableModels(models);
      if (models.length > 0) {
        setNewChatModel(models[0]);
      }
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const handleNewConversation = () => {
    setShowNewChatModal(true);
    setNewChatTitle('');
    setNewChatModel(availableModels[0] || '');
  };

  const handleCreateConversation = async () => {
    if (!newChatTitle.trim()) {
      alert('Please enter a conversation title');
      return;
    }

    try {
      const conversation = await conversationsApi.create({
        title: newChatTitle,
        model_name: newChatModel,
        temperature: 1.0,
        top_p: 1.0,
        top_k: 40,
        enable_thinking: true,
      });
      setCurrentConversation(conversation);
      setShowNewChatModal(false);
      setRefreshSidebar(prev => prev + 1);
    } catch (error) {
      console.error('Failed to create conversation:', error);
      alert('Failed to create conversation');
    }
  };

  const handleConversationUpdate = () => {
    setRefreshSidebar(prev => prev + 1);
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        key={refreshSidebar}
        currentConversation={currentConversation}
        onSelectConversation={setCurrentConversation}
        onNewConversation={handleNewConversation}
      />
      <ChatWindow
        conversation={currentConversation}
        onConversationUpdate={handleConversationUpdate}
      />

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">New Conversation</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={newChatTitle}
                onChange={(e) => setNewChatTitle(e.target.value)}
                placeholder="Enter conversation title"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <select
                value={newChatModel}
                onChange={(e) => setNewChatModel(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowNewChatModal(false)}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateConversation}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
