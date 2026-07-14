// ============================================
// NeuroSpend — Main Application
// ============================================

import React, { useState, useCallback, useEffect } from 'react';
import type { PageType, Expense, AppSettings } from './types';
import {
  loadExpenses, saveExpenses, loadSettings, saveSettings, generateId,
  resolveActiveTheme, loadSavedTheme, saveTheme,
} from './storage';
import { DEFAULT_SETTINGS } from './constants';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Transactions from './Transactions';
import Analytics from './Analytics';
import Settings from './Settings';
import AddExpenseModal from './AddExpenseModal';
import ToastContainer, { type ToastData } from './Toast';
import { PlusIcon, MenuIcon } from './Icons';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = loadSettings();
    const savedTheme = loadSavedTheme();
    return { ...saved, theme: savedTheme };
  });

  // Persist default theme for new users
  useEffect(() => {
    try {
      if (!localStorage.getItem('neurospend_theme')) {
        saveTheme('light');
      }
    } catch { /* ignore */ }
  }, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // === Apply theme to <html> element ===
  useEffect(() => {
    const activeTheme = resolveActiveTheme(settings.theme);
    const html = document.documentElement;

    if (activeTheme === 'dark') {
      html.setAttribute('data-theme', 'dark');
    } else {
      html.removeAttribute('data-theme');
    }
  }, [settings.theme]);

  // === Listen to system preference changes (when theme === 'system') ===
  useEffect(() => {
    if (settings.theme !== 'system') return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const activeTheme = resolveActiveTheme('system');
      const html = document.documentElement;
      if (activeTheme === 'dark') {
        html.setAttribute('data-theme', 'dark');
      } else {
        html.removeAttribute('data-theme');
      }
    };

    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings.theme]);

  const addToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = generateId();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // --- Expense CRUD ---
  const handleAddExpense = useCallback((data: Omit<Expense, 'id'>) => {
    if (editingExpense) {
      const updated = expenses.map(e =>
        e.id === editingExpense.id ? { ...e, ...data } : e
      );
      setExpenses(updated);
      saveExpenses(updated);
      setEditingExpense(null);
      addToast('Expense updated');
    } else {
      const newExpense: Expense = { ...data, id: generateId() };
      const updated = [newExpense, ...expenses];
      setExpenses(updated);
      saveExpenses(updated);
      addToast('Expense added');
    }
  }, [expenses, editingExpense, addToast]);

  const handleDeleteExpense = useCallback((id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    saveExpenses(updated);
    addToast('Expense deleted');
  }, [expenses, addToast]);

  const handleEditExpense = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setEditingExpense(null);
  }, []);

  // --- Settings ---
  const handleUpdateSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    // Persist theme separately for reliability
    saveTheme(newSettings.theme);
  }, []);

  const handleClearData = useCallback(() => {
    const currentTheme = settings.theme;
    const resetSettings = { ...DEFAULT_SETTINGS, theme: currentTheme };
    setExpenses(loadExpenses());
    setSettings(resetSettings);
    saveSettings(resetSettings);
    saveTheme(currentTheme);
    addToast('All data cleared');
  }, [addToast, settings.theme]);

  // --- Computed ---
  const isDark = resolveActiveTheme(settings.theme) === 'dark';

  // --- Render page ---
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            expenses={expenses}
            settings={settings}
            onDeleteExpense={handleDeleteExpense}
            onEditExpense={handleEditExpense}
            onAddExpense={() => setModalOpen(true)}
          />
        );
      case 'transactions':
        return (
          <Transactions
            expenses={expenses}
            settings={settings}
            onDeleteExpense={handleDeleteExpense}
            onEditExpense={handleEditExpense}
            onAddExpense={() => setModalOpen(true)}
          />
        );
      case 'analytics':
        return <Analytics expenses={expenses} settings={settings} isDark={isDark} />;
      case 'settings':
        return (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onClearData={handleClearData}
          />
        );
    }
  };

  return (
    <>
      {/* Background Gradient Orbs */}
      <div className="bg-gradient-orb bg-gradient-orb-1" />
      <div className="bg-gradient-orb bg-gradient-orb-2" />

      <div className="app-layout">
        {/* Mobile Header */}
        <header className="mobile-header">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <MenuIcon />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 13,
              color: 'white',
            }}>
              N
            </div>
            <span style={{
              fontWeight: 700,
              fontSize: 16,
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              NeuroSpend
            </span>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setModalOpen(true)}
            id="mobile-add-btn"
            style={{ padding: '6px 12px' }}
          >
            <PlusIcon size={16} />
          </button>
        </header>

        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userName={settings.userName}
          userEmail={settings.userEmail}
        />

        {/* Main */}
        <main className="main-content">
          {renderPage()}

          {/* Floating Action Button — pill on desktop, circle on mobile */}
          <button
            className="fab"
            id="add-expense-fab"
            onClick={() => setModalOpen(true)}
            aria-label="Add expense"
          >
            <PlusIcon size={16} />
            <span className="fab-label">Add Expense</span>
          </button>
        </main>
      </div>

      {/* Modal */}
      <AddExpenseModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSave={handleAddExpense}
        editingExpense={editingExpense}
        currencySymbol={settings.currencySymbol}
      />

      {/* Toasts */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
};

export default App;
