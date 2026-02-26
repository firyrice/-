import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github.css';

const MessageContent = ({ content, role }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const isAssistant = role === 'assistant';

  return (
    <div className="relative group">
      {/* Copy button - only for assistant messages */}
      {isAssistant && (
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white hover:bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs font-medium shadow-sm border border-gray-200"
          title="复制内容"
        >
          {copied ? '✓ 已复制' : '📋 复制'}
        </button>
      )}

      {/* Markdown content */}
      {isAssistant ? (
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight, rehypeRaw]}
            components={{
              // Custom styling for code blocks
              code({ node, inline, className, children, ...props }) {
                return inline ? (
                  <code
                    className="bg-gray-200 text-red-600 px-1 py-0.5 rounded text-sm"
                    {...props}
                  >
                    {children}
                  </code>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
              // Custom styling for links
              a({ node, children, ...props }) {
                return (
                  <a
                    className="text-blue-600 hover:text-blue-800 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    {...props}
                  >
                    {children}
                  </a>
                );
              },
              // Custom styling for tables
              table({ node, children, ...props }) {
                return (
                  <div className="overflow-x-auto my-4">
                    <table className="min-w-full border-collapse border border-gray-300" {...props}>
                      {children}
                    </table>
                  </div>
                );
              },
              th({ node, children, ...props }) {
                return (
                  <th className="border border-gray-300 bg-gray-100 px-4 py-2 text-left" {...props}>
                    {children}
                  </th>
                );
              },
              td({ node, children, ...props }) {
                return (
                  <td className="border border-gray-300 px-4 py-2" {...props}>
                    {children}
                  </td>
                );
              },
              // Custom styling for blockquotes
              blockquote({ node, children, ...props }) {
                return (
                  <blockquote
                    className="border-l-4 border-gray-300 pl-4 italic text-gray-700 my-4"
                    {...props}
                  >
                    {children}
                  </blockquote>
                );
              },
              // Custom styling for lists
              ul({ node, children, ...props }) {
                return (
                  <ul className="list-disc list-inside my-2 space-y-1" {...props}>
                    {children}
                  </ul>
                );
              },
              ol({ node, children, ...props }) {
                return (
                  <ol className="list-decimal list-inside my-2 space-y-1" {...props}>
                    {children}
                  </ol>
                );
              },
              // Custom styling for headings
              h1({ node, children, ...props }) {
                return (
                  <h1 className="text-2xl font-bold mt-4 mb-2" {...props}>
                    {children}
                  </h1>
                );
              },
              h2({ node, children, ...props }) {
                return (
                  <h2 className="text-xl font-bold mt-3 mb-2" {...props}>
                    {children}
                  </h2>
                );
              },
              h3({ node, children, ...props }) {
                return (
                  <h3 className="text-lg font-bold mt-2 mb-1" {...props}>
                    {children}
                  </h3>
                );
              },
              // Custom styling for paragraphs
              p({ node, children, ...props }) {
                return (
                  <p className="my-2" {...props}>
                    {children}
                  </p>
                );
              },
              // Custom styling for images
              img({ node, src, alt, ...props }) {
                return (
                  <img
                    src={src}
                    alt={alt || 'image'}
                    className="max-w-full h-auto rounded-lg shadow-md my-4"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EImage failed to load%3C/text%3E%3C/svg%3E';
                    }}
                    {...props}
                  />
                );
              },
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      ) : (
        <div className="whitespace-pre-wrap break-words">{content}</div>
      )}
    </div>
  );
};

export default MessageContent;
