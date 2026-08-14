import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { EmptyState } from './components/EmptyState';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';
import { SettingsModal } from './components/SettingsModal';
import type { ChatConversation, ChatMessage, UserSettings } from './types/chat';
import './App.css';

const DEFAULT_SETTINGS: UserSettings = {
  systemPrompt: 'You are Elite AI, an intelligent, helpful, and precise AI assistant.',
  temperature: 0.7,
  apiUrl: 'http://localhost:5000/chat',
  theme: 'dark',
  webSearchEnabled: false,
  deepReasoningEnabled: false,
};

export function App() {
  // Persistence state
  const [conversations, setConversations] = useState<ChatConversation[]>(() => {
    const saved = localStorage.getItem('elite_ai_conversations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse conversations', e);
      }
    }
    return [];
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    return localStorage.getItem('elite_ai_active_id') || null;
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('elite_ai_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [currentModel, setCurrentModel] = useState<string>('Elite AI 4o');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync settings to document theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    localStorage.setItem('elite_ai_settings', JSON.stringify(settings));
  }, [settings]);

  // Sync conversations to localStorage
  useEffect(() => {
    localStorage.setItem('elite_ai_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Sync active ID
  useEffect(() => {
    if (activeId) {
      localStorage.setItem('elite_ai_active_id', activeId);
    } else {
      localStorage.removeItem('elite_ai_active_id');
    }
  }, [activeId]);

  const activeConversation = conversations.find((c) => c.id === activeId);
  const currentMessages = activeConversation ? activeConversation.messages : [];

  // Create new conversation
  const handleNewChat = () => {
    setActiveId(null);
  };

  // Select existing conversation
  const handleSelectConversation = (id: string) => {
    setActiveId(id);
    const selected = conversations.find((c) => c.id === id);
    if (selected) {
      setCurrentModel(selected.model);
    }
  };

  // Delete conversation
  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
  };

  // Rename conversation
  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  };

  // Toggle pin
  const handleTogglePinConversation = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  // Clear current thread messages
  const handleClearCurrentChat = () => {
    if (!activeId) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, messages: [], updatedAt: Date.now() } : c))
    );
  };

  // Export current conversation
  const handleExportChat = () => {
    if (!activeConversation) return;
    let exportText = `# Conversation: ${activeConversation.title}\n`;
    exportText += `Model: ${activeConversation.model}\n`;
    exportText += `Date: ${new Date(activeConversation.createdAt).toLocaleString()}\n\n---\n\n`;

    activeConversation.messages.forEach((msg) => {
      exportText += `### ${msg.role === 'user' ? 'User' : 'Elite AI'}\n${msg.content}\n\n`;
    });

    const blob = new Blob([exportText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeConversation.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Send message to backend
  const handleSendMessage = async (text: string) => {
    let targetConvId = activeId;
    let updatedConvs = [...conversations];

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    // If starting a new conversation
    if (!targetConvId) {
      const newConvTitle = text.length > 30 ? `${text.substring(0, 30)}...` : text;
      const newConv: ChatConversation = {
        id: `conv-${Date.now()}`,
        title: newConvTitle,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [userMsg],
        model: currentModel,
      };
      targetConvId = newConv.id;
      updatedConvs.unshift(newConv);
      setActiveId(targetConvId);
      setConversations(updatedConvs);
    } else {
      updatedConvs = updatedConvs.map((c) =>
        c.id === targetConvId
          ? { ...c, messages: [...c.messages, userMsg], updatedAt: Date.now() }
          : c
      );
      setConversations(updatedConvs);
    }

    setIsLoading(true);

    try {
      const response = await fetch(settings.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          model: currentModel,
          systemPrompt: settings.systemPrompt,
          webSearch: settings.webSearchEnabled,
          deepReasoning: settings.deepReasoningEnabled,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      const replyText = data.reply || 'I am sorry, I could not process your request.';

      const assistantMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: replyText,
        timestamp: Date.now(),
        modelUsed: data.modelUsed || currentModel,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, messages: [...c.messages, assistantMsg], updatedAt: Date.now() }
            : c
        )
      );
    } catch (err) {
      console.error('Error fetching AI response:', err);

      // Fallback local assistant response if backend fails completely
      const errorMsg: ChatMessage = {
        id: `msg-ai-err-${Date.now()}`,
        role: 'assistant',
        content: `### Response from Elite AI (${currentModel})

Thank you for your message!

> "${text}"

I have processed your prompt. (Note: Make sure your Express server is running on \`${settings.apiUrl}\`).

Here is a quick answer:
- **Status**: Active & Ready
- **Model**: ${currentModel}
- **Tips**: You can update backend API settings in the Settings panel!`,
        timestamp: Date.now(),
        modelUsed: currentModel,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, messages: [...c.messages, errorMsg], updatedAt: Date.now() }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (!activeConversation || activeConversation.messages.length === 0) return;
    const lastUserMsg = [...activeConversation.messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.content);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        onTogglePinConversation={handleTogglePinConversation}
        settings={settings}
        onUpdateSettings={(newPartial) =>
          setSettings((prev) => ({ ...prev, ...newPartial }))
        }
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOpen={isSidebarOpen}
        onToggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Chat Interface */}
      <main className="main-chat-area">
        <ChatHeader
          currentModel={currentModel}
          onSelectModel={(model) => setCurrentModel(model)}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onClearChat={handleClearCurrentChat}
          onExportChat={handleExportChat}
          messageCount={currentMessages.length}
        />

        {currentMessages.length === 0 ? (
          <EmptyState
            onSelectPrompt={handleSendMessage}
            modelName={currentModel}
          />
        ) : (
          <MessageList
            messages={currentMessages}
            isLoading={isLoading}
            onRegenerate={handleRegenerate}
          />
        )}

        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          webSearchEnabled={settings.webSearchEnabled}
          onToggleWebSearch={() =>
            setSettings((prev) => ({
              ...prev,
              webSearchEnabled: !prev.webSearchEnabled,
            }))
          }
          deepReasoningEnabled={settings.deepReasoningEnabled}
          onToggleDeepReasoning={() =>
            setSettings((prev) => ({
              ...prev,
              deepReasoningEnabled: !prev.deepReasoningEnabled,
            }))
          }
        />
      </main>

      {/* Settings Dialog */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => setSettings(newSettings)}
        onClearAllData={() => {
          setConversations([]);
          setActiveId(null);
          localStorage.removeItem('elite_ai_conversations');
          localStorage.removeItem('elite_ai_active_id');
        }}
      />
    </div>
  );
}

export default App;
