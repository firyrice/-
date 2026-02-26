import React, { useState, useEffect } from 'react';
import { conversationsApi } from '../../api/conversations';

const ParametersPanel = ({ conversation, onUpdate }) => {
  const [temperature, setTemperature] = useState(1.0);
  const [topP, setTopP] = useState(1.0);
  const [topK, setTopK] = useState(40);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [enableThinking, setEnableThinking] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (conversation) {
      setTemperature(conversation.temperature || 1.0);
      setTopP(conversation.top_p || 1.0);
      setTopK(conversation.top_k || 40);
      setSystemPrompt(conversation.system_prompt || '');
      setEnableThinking(conversation.enable_thinking !== undefined ? conversation.enable_thinking : true);
    }
  }, [conversation]);

  const handleUpdate = async (param, value) => {
    if (!conversation) return;

    setUpdating(true);
    try {
      const updateData = {};
      if (param === 'temperature') {
        updateData.temperature = value;
        setTemperature(value);
      } else if (param === 'top_p') {
        updateData.top_p = value;
        setTopP(value);
      } else if (param === 'top_k') {
        updateData.top_k = value;
        setTopK(value);
      } else if (param === 'system_prompt') {
        updateData.system_prompt = value;
        setSystemPrompt(value);
      } else if (param === 'enable_thinking') {
        updateData.enable_thinking = value;
        setEnableThinking(value);
      }

      const updated = await conversationsApi.updateParameters(conversation.id, updateData);
      onUpdate?.(updated);
    } catch (error) {
      console.error('Failed to update parameters:', error);
      alert('Failed to update parameters');
    } finally {
      setUpdating(false);
    }
  };

  if (!conversation) return null;

  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2 flex items-center justify-between text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
      >
        <span>Model Parameters</span>
        <span className="text-xs text-gray-500">
          {isExpanded ? '▲' : '▼'}
        </span>
      </button>

      {isExpanded && (
        <div className="px-4 py-3 space-y-4">
          {/* Enable Thinking Toggle */}
          <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div>
              <label className="text-sm font-semibold text-amber-900">
                💭 Enable Thinking Mode
              </label>
              <p className="text-xs text-amber-700 mt-1">
                Display model's reasoning process before final answer
              </p>
            </div>
            <button
              onClick={() => handleUpdate('enable_thinking', !enableThinking)}
              disabled={updating}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 ${
                enableThinking ? 'bg-amber-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enableThinking ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Temperature */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-gray-700">
                Temperature
              </label>
              <span className="text-sm text-gray-600">{temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.01"
              value={temperature}
              onChange={(e) => handleUpdate('temperature', parseFloat(e.target.value))}
              disabled={updating}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Precise (0.0)</span>
              <span>Balanced (1.0)</span>
              <span>Creative (2.0)</span>
            </div>
          </div>

          {/* Top P */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-gray-700">
                Top P
              </label>
              <span className="text-sm text-gray-600">{topP.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={topP}
              onChange={(e) => handleUpdate('top_p', parseFloat(e.target.value))}
              disabled={updating}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Focused (0.0)</span>
              <span>Diverse (1.0)</span>
            </div>
          </div>

          {/* Top K */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-gray-700">
                Top K
              </label>
              <span className="text-sm text-gray-600">{topK}</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={topK}
              onChange={(e) => handleUpdate('top_k', parseInt(e.target.value))}
              disabled={updating}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Conservative (1)</span>
              <span>Moderate (40)</span>
              <span>Exploratory (100)</span>
            </div>
          </div>

          {/* System Prompt */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium text-gray-700">
                System Prompt
              </label>
              <button
                onClick={() => handleUpdate('system_prompt', systemPrompt)}
                disabled={updating}
                className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300"
              >
                Apply
              </button>
            </div>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Enter system prompt (optional)..."
              disabled={updating}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 text-sm resize-none"
              rows="3"
            />
          </div>

          {/* Info */}
          <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
            <p><strong>Temperature:</strong> Controls randomness. Lower = more focused, Higher = more creative.</p>
            <p className="mt-1"><strong>Top P:</strong> Nucleus sampling. Lower = more focused on likely tokens.</p>
            <p className="mt-1"><strong>Top K:</strong> Limits token selection. Lower = more conservative choices.</p>
            <p className="mt-1"><strong>System Prompt:</strong> Instructions that guide the model's behavior and personality.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParametersPanel;
