export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  modelUsed?: string;
  isStreaming?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  model: string;
  pinned?: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  badge?: string;
  description: string;
  iconName: 'Sparkles' | 'Zap' | 'Code' | 'Brain';
}

export interface UserSettings {
  systemPrompt: string;
  temperature: number;
  apiUrl: string;
  theme: 'dark' | 'light';
  webSearchEnabled: boolean;
  deepReasoningEnabled: boolean;
}

export interface PromptSuggestion {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: 'code' | 'write' | 'analyze' | 'ideas';
  icon: string;
}
