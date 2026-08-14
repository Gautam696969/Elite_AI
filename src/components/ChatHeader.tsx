import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Code,
  Brain,
  ChevronDown,
  Menu,
  Share2,
  Download,
  Trash2,
  Check
} from 'lucide-react';
import type { AIModel } from '../types/chat';

export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: 'Elite AI 4o',
    name: 'Elite AI 4o',
    badge: 'DEFAULT',
    description: 'High intelligence & fast reasoning for everyday tasks',
    iconName: 'Sparkles',
  },
  {
    id: 'Elite AI Reasoning',
    name: 'Elite AI Reasoning',
    badge: 'REASONING',
    description: 'Deep chain-of-thought analysis for math & complex logic',
    iconName: 'Brain',
  },
  {
    id: 'Elite AI Code Pro',
    name: 'Elite AI Code Pro',
    badge: 'DEV',
    description: 'Specialized model for code generation & refactoring',
    iconName: 'Code',
  },
];

interface ChatHeaderProps {
  currentModel: string;
  onSelectModel: (modelId: string) => void;
  onToggleSidebar: () => void;
  onClearChat: () => void;
  onExportChat: () => void;
  messageCount: number;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  currentModel,
  onSelectModel,
  onToggleSidebar,
  onClearChat,
  onExportChat,
  messageCount,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedModelObj =
    AVAILABLE_MODELS.find((m) => m.id === currentModel) || AVAILABLE_MODELS[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Brain':
        return <Brain size={18} className="model-icon purple" />;
      case 'Code':
        return <Code size={18} className="model-icon green" />;
      default:
        return <Sparkles size={18} className="model-icon gold" />;
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <header className="chat-header">
      <div className="header-left">
        <button
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          title="Toggle Sidebar"
        >
          <Menu size={20} />
        </button>

        {/* Model Picker Selector */}
        <div className="model-selector-wrapper" ref={dropdownRef}>
          <button
            className="model-selector-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="selected-model-info">
              {getIcon(selectedModelObj.iconName)}
              <span className="selected-model-name">{selectedModelObj.name}</span>
              <ChevronDown size={16} className={`chevron ${dropdownOpen ? 'up' : ''}`} />
            </div>
          </button>

          {dropdownOpen && (
            <div className="model-dropdown-menu">
              <div className="dropdown-header">Model Selection</div>
              {AVAILABLE_MODELS.map((model) => (
                <div
                  key={model.id}
                  className={`model-option ${model.id === currentModel ? 'active' : ''}`}
                  onClick={() => {
                    onSelectModel(model.id);
                    setDropdownOpen(false);
                  }}
                >
                  <div className="option-icon">{getIcon(model.iconName)}</div>
                  <div className="option-details">
                    <div className="option-title-row">
                      <span className="option-name">{model.name}</span>
                      {model.badge && (
                        <span className="option-badge">{model.badge}</span>
                      )}
                    </div>
                    <span className="option-desc">{model.description}</span>
                  </div>
                  {model.id === currentModel && (
                    <Check size={16} className="check-icon" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="header-right">
        {messageCount > 0 && (
          <>
            <button className="header-icon-btn" onClick={onExportChat} title="Export Chat">
              <Download size={18} />
            </button>
            <button className="header-icon-btn" onClick={handleShare} title="Share Link">
              {copiedShare ? <Check size={18} className="text-green" /> : <Share2 size={18} />}
            </button>
            <button className="header-icon-btn danger" onClick={onClearChat} title="Clear Messages">
              <Trash2 size={18} />
            </button>
          </>
        )}
      </div>
    </header>
  );
};
