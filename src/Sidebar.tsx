// ============================================
// NeuroSpend — Sidebar Navigation
// ============================================

import React from 'react';
import type { PageType } from './types';
import {
  DashboardIcon,
  TransactionsIcon,
  AnalyticsIcon,
  SettingsIcon,
} from './Icons';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
}

const NAV_ITEMS: { page: PageType; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { page: 'transactions', label: 'Transactions', icon: TransactionsIcon },
  { page: 'analytics', label: 'Analytics', icon: AnalyticsIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen, onClose, userName, userEmail }) => {
  const handleNav = (page: PageType) => {
    onNavigate(page);
    onClose();
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">N</div>
          <span className="sidebar-brand-name">NeuroSpend</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Menu</span>
          {NAV_ITEMS.map(({ page, label, icon: Icon }) => (
            <button
              key={page}
              id={`nav-${page}`}
              className={`sidebar-link ${currentPage === page ? 'active' : ''}`}
              onClick={() => handleNav(page)}
            >
              <Icon className="sidebar-link-icon" />
              <span>{label}</span>
            </button>
          ))}

          <span className="sidebar-section-label">Preferences</span>
          <button
            id="nav-settings"
            className={`sidebar-link ${currentPage === 'settings' ? 'active' : ''}`}
            onClick={() => handleNav('settings')}
          >
            <SettingsIcon className="sidebar-link-icon" />
            <span>Settings</span>
          </button>
        </nav>

        {/* User */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {userName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{userName}</span>
              <span className="sidebar-user-email">{userEmail}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
