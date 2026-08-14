import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUp,
  Square,
  Globe,
  Brain,
  Paperclip,
  Mic,
  Image as ImageIcon
} from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onStopGeneration?: () => void;
  webSearchEnabled: boolean;
  onToggleWebSearch: () => void;
  deepReasoningEnabled: boolean;
  onToggleDeepReasoning: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  webSearchEnabled,
  onToggleWebSearch,
  deepReasoningEnabled,
  onToggleDeepReasoning,
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (text.trim() && !isLoading) {
      onSendMessage(text.trim());
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileName = files[0].name;
      setText((prev) => (prev ? `${prev}\n[Attached file: ${fileName}]` : `[Attached file: ${fileName}]`));
    }
  };

  return (
    <div className="chat-input-wrapper">
      <form onSubmit={handleSubmit} className="chat-input-box">
        {/* Toggle Pills Bar */}
        <div className="input-pills">
          <button
            type="button"
            className={`pill-btn ${webSearchEnabled ? 'active' : ''}`}
            onClick={onToggleWebSearch}
          >
            <Globe size={14} />
            <span>Search</span>
          </button>

          <button
            type="button"
            className={`pill-btn ${deepReasoningEnabled ? 'active' : ''}`}
            onClick={onToggleDeepReasoning}
          >
            <Brain size={14} />
            <span>Reason</span>
          </button>
        </div>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Elite AI anything..."
          rows={1}
        />

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />

        {/* Action Controls Row */}
        <div className="input-controls">
          <div className="left-controls">
            <button
              type="button"
              className="control-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Attach File"
            >
              <Paperclip size={18} />
            </button>
            <button
              type="button"
              className="control-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload Image"
            >
              <ImageIcon size={18} />
            </button>
            <button
              type="button"
              className="control-btn"
              title="Voice Input (Simulated)"
              onClick={() => {
                alert('Voice recording activated. Speak now...');
              }}
            >
              <Mic size={18} />
            </button>
          </div>

          <div className="right-controls">
            {isLoading ? (
              <button
                type="button"
                className="send-btn stop"
                onClick={onStopGeneration}
                title="Stop generation"
              >
                <Square size={14} className="icon-stop" />
              </button>
            ) : (
              <button
                type="submit"
                className={`send-btn ${text.trim() ? 'active' : ''}`}
                disabled={!text.trim()}
                title="Send message"
              >
                <ArrowUp size={18} />
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="input-disclaimer">
        Elite AI can make mistakes. Verify important information.
      </div>
    </div>
  );
};
