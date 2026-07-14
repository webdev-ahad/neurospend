// ============================================
// NeuroSpend — Transactions Page
// ============================================


import React, { useState, useMemo } from 'react';
import type { Expense, AppSettings, CategoryType } from './types';
import { CATEGORIES } from './constants';
import { TrashIcon, EditIcon, SearchIcon, DownloadIcon } from './Icons';
import { Receipt, SearchX, Plus } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import CustomSelect from './CustomSelect';

const SORT_OPTIONS = [
  { value: 'date',   label: 'Sort by Date'   },
  { value: 'amount', label: 'Sort by Amount'  },
];

interface TransactionsProps {
  expenses: Expense[];
  settings: AppSettings;
  onDeleteExpense: (id: string) => void;
  onEditExpense: (expense: Expense) => void;
  onAddExpense: () => void;
}

const Transactions: React.FC<TransactionsProps> = ({ expenses, settings, onDeleteExpense, onEditExpense, onAddExpense }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<CategoryType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  const filtered = useMemo(() => {
    let result = [...expenses];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(e =>
        e.name.toLowerCase().includes(q) ||
        CATEGORIES[e.category].label.toLowerCase().includes(q) ||
        (e.note && e.note.toLowerCase().includes(q))
      );
    }

    if (filterCategory !== 'all') {
      result = result.filter(e => e.category === filterCategory);
    }

    result.sort((a, b) => {
      if (sortBy === 'amount') return b.amount - a.amount;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return result;
  }, [expenses, searchQuery, filterCategory, sortBy]);

  const fmt = (n: number) => `${settings.currencySymbol}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleExport = () => {
    const headers = ['Name', 'Amount', 'Category', 'Date', 'Note'];
    const rows = filtered.map(e => [
      e.name,
      e.amount.toFixed(2),
      CATEGORIES[e.category].label,
      formatDate(e.date),
      e.note || '',
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurospend-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Group transactions by month
  const grouped = useMemo(() => {
    const groups: { label: string; items: Expense[] }[] = [];
    const map = new Map<string, Expense[]>();

    filtered.forEach(e => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!map.has(key)) {
        map.set(key, []);
        groups.push({ label, items: map.get(key)! });
      }
      map.get(key)!.push(e);
    });

    return groups;
  }, [filtered]);

  const categoryKeys = Object.keys(CATEGORIES) as CategoryType[];

  // No expenses at all
  if (expenses.length === 0) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">All your expenses in one place</p>
        </div>
        <div className="card">
          <div className="empty-state" style={{ padding: '64px 32px' }}>
            <div className="empty-state-lucide">
              <Receipt size={28} strokeWidth={1.4} />
            </div>
            <h3 className="empty-state-title">No transactions yet</h3>
            <p className="empty-state-text">
              Start adding expenses to track your spending and gain insights.
            </p>
            <button className="btn btn-primary" onClick={onAddExpense} id="empty-add-btn-tx">
              <Plus size={16} />
              Add your first expense
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">{filtered.length} of {expenses.length} transactions</p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleExport} id="export-csv-btn">
              <DownloadIcon size={14} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div style={{ marginBottom: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {/* Search */}
        <div style={{ position: 'relative', maxWidth: 420 }}>
          <div style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-tertiary)',
            pointerEvents: 'none',
            display: 'flex',
          }}>
            <SearchIcon size={15} />
          </div>
          <input
            id="search-transactions"
            className="form-input"
            type="text"
            placeholder="Search by name, category or note…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </div>

        {/* Filter chips */}
        <div className="filter-bar">
          <button
            className={`filter-chip ${filterCategory === 'all' ? 'active' : ''}`}
            onClick={() => setFilterCategory('all')}
          >
            All
          </button>
          {categoryKeys.map(key => (
            <button
              key={key}
              className={`filter-chip ${filterCategory === key ? 'active' : ''}`}
              onClick={() => setFilterCategory(key)}
            >
              {CATEGORIES[key].label}
            </button>
          ))}

          <div style={{ marginLeft: 'auto' }}>
            <CustomSelect
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={v => setSortBy(v as 'date' | 'amount')}
              style={{ minWidth: 160 }}
            />
          </div>
        </div>
      </div>

      {/* Transaction Groups */}
      {grouped.length === 0 ? (
        <div className="card">
          <div className="empty-state" style={{ padding: '56px 32px' }}>
            <div className="empty-state-lucide">
              <SearchX size={26} strokeWidth={1.4} />
            </div>
            <h3 className="empty-state-title">No results found</h3>
            <p className="empty-state-text">
              {searchQuery
                ? `No transactions match "${searchQuery}". Try a different search.`
                : 'No transactions in this category yet.'}
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
              {(searchQuery || filterCategory !== 'all') && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => { setSearchQuery(''); setFilterCategory('all'); }}
                >
                  Clear filters
                </button>
              )}
              <button className="btn btn-primary btn-sm" onClick={onAddExpense} id="empty-add-btn-tx-filtered">
                <Plus size={14} />
                Add expense
              </button>
            </div>
          </div>
        </div>
      ) : (
        grouped.map(group => (
          <div key={group.label} className="card animate-in" style={{ marginBottom: 'var(--space-5)' }}>
            <div className="card-header">
              <h3 className="card-title" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.01em' }}>
                {group.label}
              </h3>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums' }}>
                {fmt(group.items.reduce((s, e) => s + e.amount, 0))}
              </span>
            </div>
            <div className="card-body">
              <div className="transaction-list">
                {group.items.map(tx => {
                  const cat = CATEGORIES[tx.category];
                  return (
                    <div key={tx.id} className="transaction-item">
                      <CategoryIcon category={tx.category} size={16} containerSize={40} borderRadius={12} />
                      <div className="transaction-info">
                        <div className="transaction-name">{tx.name}</div>
                        <div className="transaction-category">
                          {cat.label}
                          {tx.note && <span style={{ marginLeft: 8, color: 'var(--text-tertiary)' }}>· {tx.note}</span>}
                        </div>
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
                  );
                })}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Transactions;
