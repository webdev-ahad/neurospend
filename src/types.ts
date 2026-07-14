// ============================================
// NeuroSpend — Types & Interfaces
// ============================================

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: CategoryType;
  date: string; // ISO string
  note?: string;
}

export type CategoryType =
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'shopping'
  | 'bills'
  | 'health'
  | 'education'
  | 'travel'
  | 'other';

export interface CategoryInfo {
  label: string;
  color: string;
  bgColor: string;
}

export type PageType = 'dashboard' | 'transactions' | 'analytics' | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  monthlyBudget: number;
  userName: string;
  userEmail: string;
  notifications: boolean;
  compactView: boolean;
  theme: ThemeMode;
}
