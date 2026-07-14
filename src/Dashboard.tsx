// ============================================
// NeuroSpend — Dashboard Page
// ============================================

import React, { useMemo } from 'react';
import type { Expense, AppSettings, CategoryType } from './types';
import { CATEGORIES } from './constants';
import { WalletIcon, CalendarIcon, TagIcon, HashIcon, TrashIcon, EditIcon } from './Icons';
import { PiggyBank, TrendingUp, TrendingDown, Receipt, Plus, Tag } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

interface DashboardProps {
  expenses: Expense[];
  settings: AppSettings;
  onDeleteExpense: (id: string) => void;
  onEditExpense: (expense: Expense) => void;
  onAddExpense: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, settings, onDeleteExpense, onEditExpense, onAddExpense }) => {
  const {
    totalExpenses, monthlySpending, largestCategory,
    totalTransactions, recentTransactions, monthChange,
    thisMonthCount, lastMonthSpending,
  } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const thisMonthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const monthly = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const lastMonthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
    });
    const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const change = lastMonthTotal > 0 ? ((monthly - lastMonthTotal) / lastMonthTotal * 100) : 0;

    // Category breakdown
    const catTotals: Partial<Record<CategoryType, number>> = {};
    expenses.forEach(e => {
      catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });
    const largestCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];

    const sorted = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      totalExpenses: total,
      monthlySpending: monthly,
      largestCategory: largestCat ? { key: largestCat[0] as CategoryType, amount: largestCat[1] } : null,
      totalTransactions: expenses.length,
      recentTransactions: sorted.slice(0, 6),
      monthChange: change,
      thisMonthCount: thisMonthExpenses.length,
      lastMonthSpending: lastMonthTotal,
    };
  }, [expenses]);

  const fmt = (n: number) => `${settings.currencySymbol}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtCompact = (n: number) => `${settings.currencySymbol}${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Category breakdown for card
  const categoryBreakdown = useMemo(() => {
    const catTotals: Partial<Record<CategoryType, number>> = {};
    expenses.forEach(e => {
      catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });
    const total = Object.values(catTotals).reduce((s, v) => s + v, 0);
    return Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([key, amount]) => ({
        key: key as CategoryType,
        amount,
        percent: total > 0 ? (amount / total) * 100 : 0,
      }));
  }, [expenses]);

  // Budget calculations
  const hasBudget = settings.monthlyBudget > 0;
  const budgetPercent = hasBudget ? Math.min((monthlySpending / settings.monthlyBudget) * 100, 100) : 0;
  const budgetRemaining = hasBudget ? Math.max(settings.monthlyBudget - monthlySpending, 0) : 0;
  const isOverBudget = hasBudget && monthlySpending > settings.monthlyBudget;
  const budgetStatus = isOverBudget ? 'over' : budgetPercent >= 80 ? 'warn' : 'good';
  const budgetStatusLabel = isOverBudget ? 'Over Budget' : budgetPercent >= 80 ? 'Near Limit' : 'On Track';

  const budgetBarColor = isOverBudget
    ? 'linear-gradient(90deg, #dc2626, #f87171)'
    : budgetPercent >= 80
    ? 'linear-gradient(90deg, #d97706, #fbbf24)'
    : 'linear-gradient(90deg, #16a34a, #34d399)';

  const stats = [
    {
      id: 'total-expenses',
      label: 'Total Expenses',
      value: fmt(totalExpenses),
      icon: <WalletIcon size={17} />,
      iconBg: 'rgba(124, 58, 237, 0.1)',
      iconColor: 'var(--accent-purple)',
      footer: `${totalTransactions} transactions`,
      trend: null,
    },
    {
      id: 'monthly-spending',
      label: 'Monthly Spending',
      value: fmt(monthlySpending),
      icon: <CalendarIcon size={17} />,
      iconBg: 'rgba(8, 145, 178, 0.1)',
      iconColor: 'var(--accent-cyan)',
      footer: `${thisMonthCount} transactions this month`,
      trend: monthChange,
    },
    {
      id: 'largest-category',
      label: 'Largest Category',
      value: largestCategory ? CATEGORIES[largestCategory.key].label : '—',
      icon: <TagIcon size={17} />,
      iconBg: 'rgba(217, 119, 6, 0.1)',
      iconColor: 'var(--accent-amber)',
      footer: largestCategory ? fmt(largestCategory.amount) + ' total' : 'No data yet',
      trend: null,
    },
    {
      id: 'total-transactions',
      label: 'Total Transactions',
      value: totalTransactions.toLocaleString(),
      icon: <HashIcon size={17} />,
      iconBg: 'rgba(22, 163, 74, 0.1)',
      iconColor: 'var(--accent-emerald)',
      footer: lastMonthSpending > 0 ? `vs ${fmtCompact(lastMonthSpending)} last month` : 'All time',
      trend: null,
    },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Your financial overview at a glance</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={stat.id} id={stat.id} className={`stat-card animate-in stagger-${i + 1}`}>
            <div className="stat-card-header">
              <span className="stat-card-label">{stat.label}</span>
              <div className="stat-card-icon" style={{ background: stat.iconBg, color: stat.iconColor }}>
                {stat.icon}
              </div>
            </div>
            <div className="stat-card-value">{stat.value}</div>
            {stat.trend !== null && stat.trend !== 0 && (
              <span className={`stat-card-change ${stat.trend >= 0 ? 'negative' : 'positive'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                {stat.trend >= 0
                  ? <TrendingUp size={11} strokeWidth={2.5} />
                  : <TrendingDown size={11} strokeWidth={2.5} />}
                {Math.abs(stat.trend).toFixed(1)}% vs last month
              </span>
            )}
            {(stat.trend === null || stat.trend === 0) && stat.footer && (
              <div className="stat-card-footer">{stat.footer}</div>
            )}
          </div>
        ))}
      </div>

      {/* Budget Progress Card */}
      <div className="budget-card animate-in" style={{ animationDelay: '0.25s' }}>
        <div className="budget-card-header">
          <div className="budget-card-title">
            <PiggyBank size={16} strokeWidth={1.75} style={{ color: 'var(--accent-purple)', opacity: 0.85 }} />
            Monthly Budget
          </div>
          {hasBudget && (
            <span className={`budget-status-badge budget-status-${budgetStatus}`}>
              {budgetStatusLabel}
            </span>
          )}
        </div>

        {!hasBudget ? (
          <div className="budget-no-budget">
            <PiggyBank size={32} strokeWidth={1.4} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
            <div>
              <p className="budget-no-budget-text">
                No monthly budget set. Head to <strong>Settings</strong> to set a spending limit and track your progress here.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Progress bar */}
            <div className="budget-progress-track">
              <div
                className="budget-progress-fill"
                style={{ width: `${budgetPercent}%`, background: budgetBarColor }}
              />
            </div>

            {/* Stats row */}
            <div className="budget-stats-row">
              <div className="budget-stat">
                <div className="budget-stat-value" style={isOverBudget ? { color: 'var(--accent-rose)' } : {}}>
                  {fmt(monthlySpending)}
                </div>
                <div className="budget-stat-label">Spent</div>
              </div>
              <div className="budget-stats-divider" />
              <div className="budget-stat">
                <div className="budget-stat-value" style={{ color: isOverBudget ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                  {isOverBudget ? `−${fmt(monthlySpending - settings.monthlyBudget)}` : fmt(budgetRemaining)}
                </div>
                <div className="budget-stat-label">{isOverBudget ? 'Over budget' : 'Remaining'}</div>
              </div>
              <div className="budget-stats-divider" />
              <div className="budget-stat">
                <div className="budget-stat-value">{fmtCompact(settings.monthlyBudget)}</div>
                <div className="budget-stat-label">{budgetPercent.toFixed(0)}% used</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Content Grid */}
      <div className="content-grid">
        {/* Recent Transactions */}
        <div className="card animate-in" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <h3 className="card-title">Recent Transactions</h3>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
              {recentTransactions.length > 0 ? `Last ${recentTransactions.length}` : ''}
            </span>
          </div>
          <div className="card-body">
            {recentTransactions.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 20px' }}>
                <div className="empty-state-lucide">
                  <Receipt size={26} strokeWidth={1.5} />
                </div>
                <h3 className="empty-state-title">No transactions yet</h3>
                <p className="empty-state-text">Start tracking your expenses to see them here.</p>
                <button className="btn btn-primary btn-sm" onClick={onAddExpense} id="empty-add-btn-dash">
                  <Plus size={14} />
                  Add Expense
                </button>
              </div>
            ) : (
              <div className="transaction-list">
                {recentTransactions.map(tx => (
                  <div key={tx.id} className="transaction-item">
                    <CategoryIcon category={tx.category} size={16} containerSize={40} borderRadius={12} />
                    <div className="transaction-info">
                      <div className="transaction-name">{tx.name}</div>
                      <div className="transaction-category">{CATEGORIES[tx.category].label}</div>
                    </div>
                    <div className="transaction-details">
                      <div className="transaction-amount">−{fmt(tx.amount)}</div>
                      <div className="transaction-date">{formatDate(tx.date)}</div>
                    </div>
                    <div className="transaction-actions">
                      <button className="transaction-action-btn" onClick={() => onEditExpense(tx)} aria-label="Edit">
                        <EditIcon />
                      </button>
                      <button className="transaction-action-btn delete" onClick={() => onDeleteExpense(tx.id)} aria-label="Delete">
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card animate-in" style={{ animationDelay: '0.35s' }}>
          <div className="card-header">
            <h3 className="card-title">Category Breakdown</h3>
          </div>
          <div className="card-body">
            {categoryBreakdown.length === 0 ? (
              <div className="empty-state" style={{ padding: '40px 20px' }}>
                <div className="empty-state-lucide">
                  <Tag size={26} strokeWidth={1.4} />
                </div>
                <h3 className="empty-state-title">No data yet</h3>
                <p className="empty-state-text">Add expenses to see your spending by category.</p>
              </div>
            ) : (
              <div className="category-list">
                {categoryBreakdown.map(cat => {
                  const info = CATEGORIES[cat.key];
                  return (
                    <div key={cat.key} className="category-item" style={{ gap: 12 }}>
                      <CategoryIcon category={cat.key} size={15} containerSize={36} borderRadius={10} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span className="category-name">{info.label}</span>
                          <span className="category-amount">{fmt(cat.amount)}</span>
                        </div>
                        <div className="category-bar-container">
                          <div
                            className="category-bar"
                            style={{ width: `${cat.percent}%`, background: info.color }}
                          />
                        </div>
                      </div>
                      <span className="category-percent">{cat.percent.toFixed(0)}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
