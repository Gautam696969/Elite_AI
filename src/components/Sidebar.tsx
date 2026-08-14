import React, { useState } from 'react';
import {
  Plus,
  MessageSquare,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  Sun,
  Moon,
  Settings,
  Pin,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import type { ChatConversation, UserSettings } from '../types/chat';

interface SidebarProps {
  conversations: ChatConversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onTogglePinConversation: (id: string) => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onTogglePinConversation,
  settings,
  onUpdateSettings,
  onOpenSettings,
  isOpen,
  onToggleOpen,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pinnedList = filteredConversations.filter((c) => c.pinned);
  const recentList = filteredConversations.filter((c) => !c.pinned);

  const startRename = (c: ChatConversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditTitle(c.title);
  };

  const saveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const cancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this conversation?')) {
      onDeleteConversation(id);
    }
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onTogglePinConversation(id);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onToggleOpen}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        {/* Top Header */}
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo">
              <Sparkles className="icon-sparkle" />
            </div>
            <span className="brand-name">Elite AI</span>
            <span className="brand-badge">PRO</span>
          </div>

          <button
            className="sidebar-toggle-btn"
            onClick={onToggleOpen}
            title={isOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </div>

        {/* New Chat Button */}
        <div className="sidebar-action">
          <button className="new-chat-btn" onClick={onNewChat}>
            <Plus size={18} />
            <span>New chat</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="sidebar-search">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => setSearchTerm('')}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Conversation List */}
        <div className="sidebar-conversations">
          {pinnedList.length > 0 && (
            <div className="conversation-section">
              <div className="section-title">Pinned</div>
              {pinnedList.map((c) => (
                <div
                  key={c.id}
                  className={`conversation-item ${c.id === activeId ? 'active' : ''}`}
                  onClick={() => onSelectConversation(c.id)}
                >
                  <MessageSquare size={16} className="item-icon" />
                  {editingId === c.id ? (
                    <div className="rename-input-group">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveRename(c.id, e as any);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                      <button onClick={(e) => saveRename(c.id, e)}><Check size={14} /></button>
                      <button onClick={cancelRename}><X size={14} /></button>
                    </div>
                  ) : (
                    <>
                      <span className="item-title">{c.title}</span>
                      <div className="item-actions">
                        <button
                          className="pin-btn active"
                          title="Unpin chat"
                          onClick={(e) => handleTogglePin(c.id, e)}
                        >
                          <Pin size={13} />
                        </button>
                        <button
                          title="Rename"
                          onClick={(e) => startRename(c, e)}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          title="Delete"
                          onClick={(e) => handleDelete(c.id, e)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="conversation-section">
            <div className="section-title">Recent Chats</div>
            {recentList.length === 0 ? (
              <div className="empty-history">
                {searchTerm ? 'No matching chats' : 'No chats yet'}
              </div>
            ) : (
              recentList.map((c) => (
                <div
                  key={c.id}
                  className={`conversation-item ${c.id === activeId ? 'active' : ''}`}
                  onClick={() => onSelectConversation(c.id)}
                >
                  <MessageSquare size={16} className="item-icon" />
                  {editingId === c.id ? (
                    <div className="rename-input-group">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveRename(c.id, e as any);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                      <button onClick={(e) => saveRename(c.id, e)}><Check size={14} /></button>
                      <button onClick={cancelRename}><X size={14} /></button>
                    </div>
                  ) : (
                    <>
                      <span className="item-title">{c.title}</span>
                      <div className="item-actions">
                        <button
                          className="pin-btn"
                          title="Pin chat"
                          onClick={(e) => handleTogglePin(c.id, e)}
                        >
                          <Pin size={13} />
                        </button>
                        <button
                          title="Rename"
                          onClick={(e) => startRename(c, e)}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          title="Delete"
                          onClick={(e) => handleDelete(c.id, e)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <button
            className="footer-btn"
            onClick={() =>
              onUpdateSettings({
                theme: settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun size={18} />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon size={18} />
                <span>Dark mode</span>
              </>
            )}
          </button>

          <button className="footer-btn" onClick={onOpenSettings}>
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">E</div>
            <div className="user-info">
              <span className="user-name">Elite Member</span>
              <span className="user-tier">Pro Access</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
