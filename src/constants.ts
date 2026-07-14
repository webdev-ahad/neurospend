// ============================================
// NeuroSpend - Constants & Category Config
// ============================================

import type { CategoryInfo, CategoryType, AppSettings } from './types';

export const CATEGORIES: Record<CategoryType, CategoryInfo> = {
  food: {
    label: 'Food & Dining',
    color: 'var(--cat-food)',
    bgColor: 'rgba(245, 158, 11, 0.12)',
  },
  transport: {
    label: 'Transport',
    color: 'var(--cat-transport)',
    bgColor: 'rgba(59, 130, 246, 0.12)',
  },
  entertainment: {
    label: 'Entertainment',
    color: 'var(--cat-entertainment)',
    bgColor: 'rgba(236, 72, 153, 0.12)',
  },
  shopping: {
    label: 'Shopping',
    color: 'var(--cat-shopping)',
    bgColor: 'rgba(167, 139, 250, 0.12)',
  },
  bills: {
    label: 'Bills & Utilities',
    color: 'var(--cat-bills)',
    bgColor: 'rgba(239, 68, 68, 0.12)',
  },
  health: {
    label: 'Health',
    color: 'var(--cat-health)',
    bgColor: 'rgba(52, 211, 153, 0.12)',
  },
  education: {
    label: 'Education',
    color: 'var(--cat-education)',
    bgColor: 'rgba(6, 182, 212, 0.12)',
  },
  travel: {
    label: 'Travel',
    color: 'var(--cat-travel)',
    bgColor: 'rgba(249, 115, 22, 0.12)',
  },
  other: {
    label: 'Other',
    color: 'var(--cat-other)',
    bgColor: 'rgba(107, 114, 128, 0.12)',
  },
};

export const CATEGORY_CHART_COLORS = [
  '#f59e0b',
  '#3b82f6',
  '#ec4899',
  '#a78bfa',
  '#ef4444',
  '#34d399',
  '#06b6d4',
  '#f97316',
  '#6b7280',
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  currencySymbol: '$',
  monthlyBudget: 5000,
  userName: 'Alex Morgan',
  userEmail: 'alex@neurospend.io',
  notifications: true,
  compactView: false,
  theme: 'light',
};

export const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '\u20ac', label: 'Euro' },
  { code: 'GBP', symbol: '\u00a3', label: 'British Pound' },
  { code: 'PKR', symbol: '\u20a8', label: 'Pakistani Rupee' },
  { code: 'INR', symbol: '\u20b9', label: 'Indian Rupee' },
  { code: 'JPY', symbol: '\u00a5', label: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar' },
];

export const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
