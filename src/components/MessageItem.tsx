import React, { useState } from 'react';
import {
  Sparkles,
  User,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCw
} from 'lucide-react';
import type { ChatMessage } from '../types/chat';

interface MessageItemProps {
  message: ChatMessage;
  onRegenerate?: () => void;
  onEdit?: (newContent: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  onRegenerate,
}) => {
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const isUser = message.role === 'user';

  const copyMessageContent = () => {
    navigator.clipboard.writeText(message.content);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  };

  const copyCodeSnippet = (codeText: string, index: number) => {
    navigator.clipboard.writeText(codeText);
    const key = `code-${index}`;
    setCopiedCodeId(key);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Basic custom markdown parser for code blocks, bold text, headings, bullet points
  const renderFormattedContent = (content: string) => {
    // Check for code blocks ```
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    let blockCount = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Text before code block
      if (match.index > lastIndex) {
        parts.push(
          <div key={`text-${lastIndex}`}>
            {parseSimpleMarkdown(content.substring(lastIndex, match.index))}
          </div>
        );
      }

      const lang = match[1] || 'code';
      const codeText = match[2].trim();
      const codeIndex = blockCount++;
      const isCodeCopied = copiedCodeId === `code-${codeIndex}`;

      parts.push(
        <div key={`codeblock-${codeIndex}`} className="code-block">
          <div className="code-header">
            <span className="code-lang">{lang.toUpperCase()}</span>
            <button
              className="copy-code-btn"
              onClick={() => copyCodeSnippet(codeText, codeIndex)}
            >
              {isCodeCopied ? (
                <>
                  <Check size={14} className="icon-success" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
          <pre className="code-content">
            <code>{codeText}</code>
          </pre>
        </div>
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push(
        <div key={`text-${lastIndex}`}>
          {parseSimpleMarkdown(content.substring(lastIndex))}
        </div>
      );
    }

    return parts;
  };

  const parseSimpleMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="line-break" />;

      // Headings
      if (trimmed.startsWith('#### ')) {
        return <h4 key={idx}>{processInlineStyles(trimmed.replace('#### ', ''))}</h4>;
      }
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx}>{processInlineStyles(trimmed.replace('### ', ''))}</h3>;
      }
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx}>{processInlineStyles(trimmed.replace('## ', ''))}</h2>;
      }
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx}>{processInlineStyles(trimmed.replace('# ', ''))}</h1>;
      }

      // Bullet points
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <li key={idx} className="bullet-point">
            {processInlineStyles(trimmed.substring(2))}
          </li>
        );
      }

      // Blockquotes
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote key={idx} className="quote">
            {processInlineStyles(trimmed.substring(2))}
          </blockquote>
        );
      }

      return <p key={idx}>{processInlineStyles(trimmed)}</p>;
    });
  };

  const processInlineStyles = (raw: string) => {
    // Handle inline code `code`
    const inlineCodeParts = raw.split(/`([^`]+)`/g);
    return inlineCodeParts.map((part, i) => {
      if (i % 2 === 1) {
        return <code key={i} className="inline-code">{part}</code>;
      }
      // Handle bold **text**
      const boldParts = part.split(/\*\*([^*]+)\*\*/g);
      return boldParts.map((bPart, j) => {
        if (j % 2 === 1) {
          return <strong key={j}>{bPart}</strong>;
        }
        return bPart;
      });
    });
  };

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-container">
        <div className="avatar-wrapper">
          {isUser ? (
            <div className="user-avatar">
              <User size={16} />
            </div>
          ) : (
            <div className="ai-avatar">
              <Sparkles size={16} />
            </div>
          )}
        </div>

        <div className="message-content-wrapper">
          <div className="message-header">
            <span className="sender-name">{isUser ? 'You' : 'Elite AI'}</span>
            {message.modelUsed && !isUser && (
              <span className="model-tag">{message.modelUsed}</span>
            )}
            <span className="timestamp">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div className="message-text">
            {renderFormattedContent(message.content)}
            {message.isStreaming && <span className="typing-cursor">▌</span>}
          </div>

          {/* Action bar for response */}
          {!isUser && !message.isStreaming && (
            <div className="message-actions">
              <button
                className="action-btn"
                onClick={copyMessageContent}
                title="Copy response"
              >
                {copiedMsg ? <Check size={14} className="icon-success" /> : <Copy size={14} />}
              </button>
              <button
                className={`action-btn ${feedback === 'up' ? 'active' : ''}`}
                onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
                title="Good response"
              >
                <ThumbsUp size={14} />
              </button>
              <button
                className={`action-btn ${feedback === 'down' ? 'active' : ''}`}
                onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
                title="Bad response"
              >
                <ThumbsDown size={14} />
              </button>
              {onRegenerate && (
                <button
                  className="action-btn"
                  onClick={onRegenerate}
                  title="Regenerate response"
                >
                  <RotateCw size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
