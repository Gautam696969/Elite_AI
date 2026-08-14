import React from 'react';
import { X, RotateCcw, Save, Sliders, Server, MessageSquareQuote } from 'lucide-react';
import type { UserSettings } from '../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  onClearAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onClearAllData,
}) => {
  const [formSettings, setFormSettings] = React.useState<UserSettings>(settings);

  React.useEffect(() => {
    setFormSettings(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formSettings);
    onClose();
  };

  const handleReset = () => {
    const defaultSettings: UserSettings = {
      systemPrompt: 'You are Elite AI, a helpful, intelligent, and precise AI assistant.',
      temperature: 0.7,
      apiUrl: 'http://localhost:5000/chat',
      theme: 'dark',
      webSearchEnabled: false,
      deepReasoningEnabled: false,
    };
    setFormSettings(defaultSettings);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-title">
            <Sliders size={20} className="icon-gold" />
            <span>Elite AI Preferences</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="modal-body">
          {/* System Prompt */}
          <div className="form-group">
            <label>
              <MessageSquareQuote size={16} />
              <span>Custom System Prompt</span>
            </label>
            <textarea
              rows={3}
              value={formSettings.systemPrompt}
              onChange={(e) =>
                setFormSettings({ ...formSettings, systemPrompt: e.target.value })
              }
              placeholder="Set how Elite AI behaves..."
            />
          </div>

          {/* Temperature Slider */}
          <div className="form-group">
            <div className="label-with-value">
              <label>Creativity (Temperature)</label>
              <span className="value-badge">{formSettings.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={formSettings.temperature}
              onChange={(e) =>
                setFormSettings({
                  ...formSettings,
                  temperature: parseFloat(e.target.value),
                })
              }
            />
            <div className="slider-labels">
              <span>0.0 (Precise)</span>
              <span>0.5 (Balanced)</span>
              <span>1.0 (Creative)</span>
            </div>
          </div>

          {/* API Server Endpoint */}
          <div className="form-group">
            <label>
              <Server size={16} />
              <span>Backend API URL</span>
            </label>
            <input
              type="text"
              value={formSettings.apiUrl}
              onChange={(e) =>
                setFormSettings({ ...formSettings, apiUrl: e.target.value })
              }
            />
          </div>

          {/* Danger Zone */}
          <div className="danger-zone">
            <div className="danger-info">
              <span className="danger-title">Clear Local History</span>
              <span className="danger-desc">
                Permanently delete all saved conversations from your browser.
              </span>
            </div>
            <button
              type="button"
              className="danger-btn"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear ALL chat data?')) {
                  onClearAllData();
                  onClose();
                }
              }}
            >
              Clear All Data
            </button>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
            >
              <RotateCcw size={15} />
              <span>Reset Defaults</span>
            </button>
            <button type="submit" className="btn-primary">
              <Save size={15} />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
