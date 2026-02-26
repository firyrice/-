import React, { useEffect, useRef, useState } from 'react';
import MessageContent from './MessageContent';

const MessageList = ({ messages, thinkingContent, streamingContent }) => {
  const messagesEndRef = useRef(null);
  const [collapsedThinking, setCollapsedThinking] = useState({});

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinkingContent, streamingContent]);

  const toggleThinking = (messageId) => {
    setCollapsedThinking(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message, idx) => (
        <div key={idx}>
          {/* User message */}
          {message.role === 'user' && (
            <div className="flex justify-end mb-4">
              <div className="max-w-3xl">
                <div className="rounded-lg p-4 bg-blue-600 text-white">
                  <MessageContent content={message.content} role="user" />
                  {message.has_files && message.files && message.files.length > 0 && (
                    <div className="mt-2 text-xs opacity-75">
                      {message.files.length} file(s) attached
                    </div>
                  )}
                  {message.image_urls && message.image_urls.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.image_urls.map((url, urlIdx) => (
                        <img
                          key={urlIdx}
                          src={url}
                          alt={`Attached ${urlIdx + 1}`}
                          className="max-w-full h-auto rounded-lg shadow-md"
                          style={{ maxHeight: '300px' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="100"%3E%3Crect fill="%23666" width="200" height="100"/%3E%3Ctext fill="%23fff" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EFailed to load%3C/text%3E%3C/svg%3E';
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Assistant message */}
          {message.role === 'assistant' && (
            <div className="flex justify-start">
              <div className="max-w-3xl">
                {/* Thinking section */}
                {message.thinking_content && (
                  <div className="rounded-lg overflow-hidden bg-amber-50 border-l-4 border-amber-400 mb-2">
                    <button
                      onClick={() => toggleThinking(message.id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-amber-100 transition-colors"
                    >
                      <span className="text-amber-700 text-sm font-semibold">
                        💭 思考过程
                      </span>
                      <span className="text-amber-600 text-xs">
                        {collapsedThinking[message.id] ? '展开 ▼' : '收起 ▲'}
                      </span>
                    </button>
                    {!collapsedThinking[message.id] && (
                      <div className="px-4 pb-4 whitespace-pre-wrap break-words text-sm text-amber-900 opacity-80">
                        {message.thinking_content}
                      </div>
                    )}
                  </div>
                )}

                {/* Message content */}
                <div className="rounded-lg p-4 bg-gray-100 text-gray-900">
                  <MessageContent content={message.content} role={message.role} />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Streaming content */}
      {(thinkingContent || streamingContent) && (
        <div className="flex justify-start">
          <div className="max-w-3xl">
            <div className="rounded-lg overflow-hidden bg-gray-100">
              {thinkingContent && (
                <div className="bg-amber-50 border-l-4 border-amber-400 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-amber-700 text-sm font-semibold">💭 思考中...</span>
                  </div>
                  <div className="whitespace-pre-wrap break-words text-sm text-amber-900 opacity-80">
                    {thinkingContent}
                  </div>
                </div>
              )}

              {streamingContent && (
                <div className="p-4 text-gray-900">
                  <MessageContent content={streamingContent} role="assistant" />
                  <span className="inline-block w-2 h-4 ml-1 bg-gray-400 animate-pulse" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
