import React from 'react';
import { Sparkles, Code2, PenTool, Lightbulb, BarChart2 } from 'lucide-react';
import type { PromptSuggestion } from '../types/chat';

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
  modelName: string;
}

const SUGGESTIONS: PromptSuggestion[] = [
  {
    id: '1',
    title: 'Code & Debug',
    description: 'Write a React TypeScript hook for local storage with state sync',
    prompt: 'Write a robust React TypeScript hook `useLocalStorage` with auto cross-tab sync and proper type definitions.',
    category: 'code',
    icon: 'Code2',
  },
  {
    id: '2',
    title: 'Draft & Refine',
    description: 'Draft a clean product launch message for developers',
    prompt: 'Write a compelling product launch email announcing Elite AI to a developer audience.',
    category: 'write',
    icon: 'PenTool',
  },
  {
    id: '3',
    title: 'Brainstorm Ideas',
    description: 'Suggest 5 innovative SaaS ideas for developer tools',
    prompt: 'Give me 5 unique micro-SaaS product ideas specifically targeting web developers and AI builders.',
    category: 'ideas',
    icon: 'Lightbulb',
  },
  {
    id: '4',
    title: 'Analyze Architecture',
    description: 'Explain microservices vs monolith architecture tradeoffs',
    prompt: 'Explain the key architectural tradeoffs between modular monoliths and microservices for scalable web apps.',
    category: 'analyze',
    icon: 'BarChart2',
  },
];

export const EmptyState: React.FC<EmptyStateProps> = ({ onSelectPrompt, modelName }) => {
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return <Code2 size={20} className="card-icon code" />;
      case 'PenTool':
        return <PenTool size={20} className="card-icon pen" />;
      case 'Lightbulb':
        return <Lightbulb size={20} className="card-icon bulb" />;
      case 'BarChart2':
        return <BarChart2 size={20} className="card-icon chart" />;
      default:
        return <Sparkles size={20} className="card-icon sparkle" />;
    }
  };

  return (
    <div className="empty-state">
      <div className="hero-logo-container">
        <div className="glowing-avatar">
          <Sparkles className="hero-sparkle" />
        </div>
        <h1 className="hero-title">Elite AI</h1>
        <p className="hero-subtitle">
          Powered by <strong>{modelName}</strong>. What would you like to build or explore today?
        </p>
      </div>

      <div className="suggestions-grid">
        {SUGGESTIONS.map((item) => (
          <div
            key={item.id}
            className="suggestion-card"
            onClick={() => onSelectPrompt(item.prompt)}
          >
            <div className="card-header">
              {renderIcon(item.icon)}
              <span className="card-title">{item.title}</span>
            </div>
            <p className="card-description">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
