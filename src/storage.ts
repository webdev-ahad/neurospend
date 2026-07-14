// ============================================
// NeuroSpend — LocalStorage Persistence
// ============================================

import type { Expense, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './constants';

const STORAGE_KEYS = {
  EXPENSES: 'neurospend_expenses',
  SETTINGS: 'neurospend_settings',
} as const;

// --- Expenses ---

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!raw) return generateSampleData();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return generateSampleData();
    return parsed;
  } catch {
    return generateSampleData();
  }
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

// --- Settings ---

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// --- Clear All ---

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEYS.EXPENSES);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
}

// --- Generate Realistic Sample Data ---

function generateSampleData(): Expense[] {
  const now = new Date();
  const samples: Omit<Expense, 'id'>[] = [
    { name: 'Whole Foods Market', amount: 87.43, category: 'food', date: daysAgo(now, 0), note: 'Weekly groceries' },
    { name: 'Uber Ride', amount: 24.50, category: 'transport', date: daysAgo(now, 1) },
    { name: 'Netflix Subscription', amount: 15.99, category: 'entertainment', date: daysAgo(now, 2), note: 'Monthly plan' },
    { name: 'Nike Air Max', amount: 179.00, category: 'shopping', date: daysAgo(now, 3) },
    { name: 'Electric Bill', amount: 142.30, category: 'bills', date: daysAgo(now, 4), note: 'July billing cycle' },
    { name: 'Gym Membership', amount: 49.99, category: 'health', date: daysAgo(now, 5) },
    { name: 'Udemy Course', amount: 12.99, category: 'education', date: daysAgo(now, 6), note: 'React Masterclass' },
    { name: 'Starbucks Coffee', amount: 6.75, category: 'food', date: daysAgo(now, 7) },
    { name: 'Gas Station', amount: 52.80, category: 'transport', date: daysAgo(now, 8) },
    { name: 'Spotify Premium', amount: 9.99, category: 'entertainment', date: daysAgo(now, 9) },
    { name: 'Amazon Order', amount: 34.99, category: 'shopping', date: daysAgo(now, 10), note: 'USB-C cables' },
    { name: 'Water Bill', amount: 38.50, category: 'bills', date: daysAgo(now, 12) },
    { name: 'Pharmacy', amount: 22.40, category: 'health', date: daysAgo(now, 14) },
    { name: 'Chipotle', amount: 13.25, category: 'food', date: daysAgo(now, 15) },
    { name: 'Train Pass', amount: 120.00, category: 'transport', date: daysAgo(now, 18), note: 'Monthly metro pass' },
    { name: 'Movie Tickets', amount: 28.00, category: 'entertainment', date: daysAgo(now, 20) },
    { name: 'Internet Bill', amount: 79.99, category: 'bills', date: daysAgo(now, 22) },
    { name: 'Bookstore', amount: 45.00, category: 'education', date: daysAgo(now, 25), note: 'Design books' },
    { name: 'Weekend Getaway', amount: 350.00, category: 'travel', date: daysAgo(now, 28), note: 'Beach trip' },
    { name: 'Trader Joe\'s', amount: 62.15, category: 'food', date: daysAgo(now, 30) },
    { name: 'Uber Eats', amount: 31.50, category: 'food', date: daysAgo(now, 32) },
    { name: 'Parking Fee', amount: 15.00, category: 'transport', date: daysAgo(now, 35) },
    { name: 'Concert Tickets', amount: 95.00, category: 'entertainment', date: daysAgo(now, 38) },
    { name: 'Zara', amount: 128.00, category: 'shopping', date: daysAgo(now, 40) },
    { name: 'Phone Bill', amount: 85.00, category: 'bills', date: daysAgo(now, 42) },
    { name: 'Dentist Visit', amount: 200.00, category: 'health', date: daysAgo(now, 45) },
    { name: 'Skillshare', amount: 13.99, category: 'education', date: daysAgo(now, 48) },
    { name: 'Flight to NYC', amount: 285.00, category: 'travel', date: daysAgo(now, 55), note: 'Business trip' },
    { name: 'Misc Supplies', amount: 19.99, category: 'other', date: daysAgo(now, 58) },
    { name: 'Sushi Restaurant', amount: 56.80, category: 'food', date: daysAgo(now, 60) },
    { name: 'Car Wash', amount: 25.00, category: 'transport', date: daysAgo(now, 65) },
    { name: 'Gaming Subscription', amount: 14.99, category: 'entertainment', date: daysAgo(now, 70) },
    { name: 'IKEA Furniture', amount: 249.00, category: 'shopping', date: daysAgo(now, 75) },
    { name: 'Electricity', amount: 135.00, category: 'bills', date: daysAgo(now, 80) },
    { name: 'Yoga Class', amount: 35.00, category: 'health', date: daysAgo(now, 85) },
  ];

  const expenses: Expense[] = samples.map((s, i) => ({
    ...s,
    id: `sample-${i}-${Date.now()}`,
  }));

  saveExpenses(expenses);
  return expenses;
}

function daysAgo(from: Date, days: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

// --- Utility ---

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// --- Theme ---

const THEME_KEY = 'neurospend_theme';

/**
 * Resolves the active theme: saved pref → system pref → 'light'
 * Returns 'light' or 'dark' (never 'system').
 */
export function resolveActiveTheme(themeSetting: 'light' | 'dark' | 'system'): 'light' | 'dark' {
  if (themeSetting === 'light') return 'light';
  if (themeSetting === 'dark') return 'dark';
  // system
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function loadSavedTheme(): 'light' | 'dark' | 'system' {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch { /* ignore */ }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark' | 'system'): void {
  localStorage.setItem(THEME_KEY, theme);
}
