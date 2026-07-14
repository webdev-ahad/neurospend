// ============================================
// NeuroSpend — Settings Page
// ============================================

import React, { useState } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import type { AppSettings, ThemeMode } from './types';
import { CURRENCY_OPTIONS } from './constants';
import { clearAllData } from './storage';
import CustomSelect from './CustomSelect';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onClearData: () => void;
}

// Icon map for each theme mode
const THEME_CONFIG: Record<ThemeMode, { icon: React.ReactNode; label: string }> = {
  light:  { icon: <Sun  size={14} strokeWidth={2} />, label: 'Light'  },
  system: { icon: <Monitor size={14} strokeWidth={2} />, label: 'System' },
  dark:   { icon: <Moon size={14} strokeWidth={2} />, label: 'Dark'   },
};

const CURRENCY_OPTIONS_SELECT = CURRENCY_OPTIONS.map(c => ({
  value: c.code,
  label: `${c.symbol}  ${c.label}`,
}));

const Settings: React.FC<SettingsProps> = ({ settings, onUpdateSettings, onClearData }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const update = (partial: Partial<AppSettings>) => {
    onUpdateSettings({ ...settings, ...partial });
  };

  const handleCurrencyChange = (code: string) => {
    const currency = CURRENCY_OPTIONS.find(c => c.code === code);
    if (currency) {
      update({ currency: currency.code, currencySymbol: currency.symbol });
    }
  };

  const handleClearData = () => {
    clearAllData();
    onClearData();
    setShowConfirm(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="page-subtitle">Customize your NeuroSpend experience</p>
          </div>
        </div>
      </div>

      {/* Profile */}
      <div className="settings-section animate-in">
        <h2 className="settings-section-title">Profile</h2>
        <div className="settings-card">
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Display Name</span>
              <span className="settings-row-desc">This appears in the sidebar</span>
            </div>
            <input
              id="settings-name"
              className="form-input"
              type="text"
              value={settings.userName}
              onChange={e => update({ userName: e.target.value })}
              style={{ maxWidth: 220, textAlign: 'right' }}
            />
          </div>
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Email</span>
              <span className="settings-row-desc">Your account email</span>
            </div>
            <input
              id="settings-email"
              className="form-input"
              type="email"
              value={settings.userEmail}
              onChange={e => update({ userEmail: e.target.value })}
              style={{ maxWidth: 260, textAlign: 'right' }}
            />
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="settings-section animate-in" style={{ animationDelay: '0.1s' }}>
        <h2 className="settings-section-title">Appearance</h2>
        <div className="settings-card">
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Theme</span>
              <span className="settings-row-desc">Choose your preferred colour scheme</span>
            </div>

            {/* Premium segmented control */}
            <div className="theme-segmented" id="theme-selector" role="group" aria-label="Theme selection">
              {(Object.keys(THEME_CONFIG) as ThemeMode[]).map(mode => {
                const { icon, label } = THEME_CONFIG[mode];
                const isActive = settings.theme === mode;
                return (
                  <button
                    key={mode}
                    id={`theme-${mode}`}
                    type="button"
                    className={`theme-segment-btn${isActive ? ' active' : ''}`}
                    onClick={() => update({ theme: mode })}
                    aria-pressed={isActive}
                    title={label}
                  >
                    <span className="theme-segment-icon" aria-hidden="true">{icon}</span>
                    <span className="theme-segment-label">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="settings-section animate-in" style={{ animationDelay: '0.15s' }}>
        <h2 className="settings-section-title">Preferences</h2>
        <div className="settings-card">
          {/* Currency */}
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Currency</span>
              <span className="settings-row-desc">Used for displaying amounts</span>
            </div>
            <CustomSelect
              id="settings-currency"
              value={settings.currency}
              onChange={handleCurrencyChange}
              options={CURRENCY_OPTIONS_SELECT}
              style={{ minWidth: 210 }}
            />
          </div>

          {/* Monthly Budget */}
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Monthly Budget</span>
              <span className="settings-row-desc">Set a spending target</span>
            </div>
            <input
              id="settings-budget"
              className="form-input"
              type="number"
              min="0"
              step="100"
              value={settings.monthlyBudget}
              onChange={e => update({ monthlyBudget: parseFloat(e.target.value) || 0 })}
              style={{ maxWidth: 140, textAlign: 'right' }}
            />
          </div>

          {/* Notifications */}
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Notifications</span>
              <span className="settings-row-desc">Show budget alerts</span>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={e => update({ notifications: e.target.checked })}
              />
              <span className="toggle-slider" />
            </label>
          </div>

          {/* Compact View */}
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Compact View</span>
              <span className="settings-row-desc">Reduce spacing in lists</span>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.compactView}
                onChange={e => update({ compactView: e.target.checked })}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="settings-section animate-in" style={{ animationDelay: '0.25s' }}>
        <h2 className="settings-section-title" style={{ color: 'var(--accent-rose)' }}>Danger Zone</h2>
        <div className="settings-card" style={{ borderColor: 'rgba(220, 38, 38, 0.15)' }}>
          <div className="settings-row">
            <div className="settings-row-info">
              <span className="settings-row-label">Clear All Data</span>
              <span className="settings-row-desc">Permanently delete all expenses and reset settings</span>
            </div>
            {showConfirm ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-danger btn-sm" onClick={handleClearData} id="confirm-clear-btn">
                  Yes, Clear Everything
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setShowConfirm(false)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button className="btn btn-danger btn-sm" onClick={() => setShowConfirm(true)} id="clear-data-btn">
                Clear Data
              </button>
            )}
          </div>
        </div>
      </div>

      {/* About */}
      <div className="settings-section animate-in" style={{ animationDelay: '0.35s' }}>
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-8)',
          color: 'var(--text-tertiary)',
          fontSize: 13,
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 8,
            fontSize: 15,
            fontWeight: 600,
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            NeuroSpend
          </div>
          <p>Intelligent Expense Tracking</p>
          <p style={{ marginTop: 4 }}>Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
