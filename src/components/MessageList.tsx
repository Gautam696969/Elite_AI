import React, { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/chat';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onRegenerate: () => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  onRegenerate,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="message-list-container">
      <div className="message-list">
        {messages.map((message, index) => (
          <MessageItem
            key={message.id}
            message={message}
            onRegenerate={
              index === messages.length - 1 && message.role === 'assistant'
                ? onRegenerate
                : undefined
            }
          />
        ))}

        {isLoading && (
          <div className="loading-indicator-row">
            <div className="ai-avatar">
              <span className="sparkle-pulse">✨</span>
            </div>
            <div className="loading-dots">
              <div className="dot" />
              <div className="dot" />
              <div className="dot" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
