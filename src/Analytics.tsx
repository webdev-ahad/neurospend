// ============================================
// NeuroSpend — Analytics Page
// ============================================

import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Line, Bar } from 'react-chartjs-2';
import type { Expense, AppSettings, CategoryType } from './types';
import { CATEGORIES, CATEGORY_CHART_COLORS, MONTH_LABELS } from './constants';

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip, Legend);

interface AnalyticsProps {
  expenses: Expense[];
  settings: AppSettings;
  isDark: boolean;
}

const Analytics: React.FC<AnalyticsProps> = ({ expenses, settings, isDark }) => {
  const fmt = (n: number) => `${settings.currencySymbol}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  // Chart theme tokens — derived from isDark
  const chartColors = useMemo(() => ({
    grid: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(17, 24, 39, 0.06)',
    text: isDark ? 'rgba(240, 240, 245, 0.5)' : '#9ca3af',
    tooltipBg: isDark ? 'rgba(13, 13, 21, 0.97)' : 'rgba(255, 255, 255, 0.98)',
    tooltipBorder: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e4e4e7',
    tooltipTitle: isDark ? '#f0f0f5' : '#111827',
    tooltipBody: isDark ? 'rgba(240,240,245,0.7)' : '#6b7280',
    lineColor: isDark ? '#a78bfa' : '#7c3aed',
    lineFillStart: isDark ? 'rgba(167, 139, 250, 0.28)' : 'rgba(124, 58, 237, 0.1)',
    lineFillEnd: 'rgba(124, 58, 237, 0.0)',
    barBg: isDark ? 'rgba(99, 102, 241, 0.5)' : 'rgba(79, 70, 229, 0.5)',
    barHover: isDark ? 'rgba(99, 102, 241, 0.8)' : 'rgba(79, 70, 229, 0.8)',
    doughnutBorder: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
  }), [isDark]);

  // Category data for doughnut
  const categoryData = useMemo(() => {
    const catTotals: Partial<Record<CategoryType, number>> = {};
    expenses.forEach(e => {
      catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });
    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const labels = sorted.map(([key]) => CATEGORIES[key as CategoryType].label);
    const data = sorted.map(([, val]) => val);
    const colors = sorted.map(([key]) => {
      const idx = Object.keys(CATEGORIES).indexOf(key);
      return CATEGORY_CHART_COLORS[idx] || '#6b7280';
    });
    return { labels, data, colors };
  }, [expenses]);

  // Monthly trend data
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const months: { label: string; total: number }[] = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      const total = expenses
        .filter(e => {
          const ed = new Date(e.date);
          return ed.getMonth() === month && ed.getFullYear() === year;
        })
        .reduce((s, e) => s + e.amount, 0);
      months.push({
        label: `${MONTH_LABELS[month]} ${year.toString().slice(2)}`,
        total,
      });
    }
    return months;
  }, [expenses]);

  // Daily spending for current month
  const dailySpending = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daily: number[] = new Array(daysInMonth).fill(0);

    expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .forEach(e => {
        const day = new Date(e.date).getDate();
        daily[day - 1] += e.amount;
      });

    return {
      labels: Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString()),
      data: daily,
    };
  }, [expenses]);

  // Statistics
  const stats = useMemo(() => {
    if (expenses.length === 0) return { avg: 0, highest: 0, lowest: 0, dailyAvg: 0 };
    const amounts = expenses.map(e => e.amount);
    const total = amounts.reduce((s, a) => s + a, 0);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
    const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
    const dayOfMonth = now.getDate();

    return {
      avg: total / amounts.length,
      highest: Math.max(...amounts),
      lowest: Math.min(...amounts),
      dailyAvg: dayOfMonth > 0 ? monthTotal / dayOfMonth : 0,
    };
  }, [expenses]);

  const tooltipBase = {
    backgroundColor: chartColors.tooltipBg,
    titleColor: chartColors.tooltipTitle,
    bodyColor: chartColors.tooltipBody,
    borderColor: chartColors.tooltipBorder,
    borderWidth: 1,
    cornerRadius: 12,
    padding: 12,
    titleFont: { family: "'Plus Jakarta Sans'", weight: 600 },
    bodyFont: { family: "'Plus Jakarta Sans'" },
  };

  const doughnutData = {
    labels: categoryData.labels,
    datasets: [{
      data: categoryData.data,
      backgroundColor: categoryData.colors,
      borderWidth: 2,
      borderColor: isDark ? 'rgba(13,13,21,0.6)' : '#ffffff',
      hoverBorderWidth: 3,
      hoverBorderColor: chartColors.doughnutBorder,
      spacing: 2,
      borderRadius: 4,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipBase,
        callbacks: {
          label: (ctx: { label?: string; raw?: unknown }) => ` ${ctx.label}: ${fmt(ctx.raw as number)}`,
        },
      },
    },
  };

  const lineData = {
    labels: monthlyTrend.map(m => m.label),
    datasets: [{
      label: 'Monthly Spending',
      data: monthlyTrend.map(m => m.total),
      borderColor: chartColors.lineColor,
      backgroundColor: (ctx: { chart: { ctx: CanvasRenderingContext2D; chartArea?: { top: number; bottom: number } } }) => {
        const gradient = ctx.chart.ctx.createLinearGradient(0, ctx.chart.chartArea?.top || 0, 0, ctx.chart.chartArea?.bottom || 300);
        gradient.addColorStop(0, chartColors.lineFillStart);
        gradient.addColorStop(1, chartColors.lineFillEnd);
        return gradient;
      },
      borderWidth: 2.5,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointHoverBackgroundColor: chartColors.lineColor,
      pointHoverBorderColor: isDark ? '#fff' : '#fff',
      pointHoverBorderWidth: 2,
    }],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipBase,
        callbacks: {
          label: (ctx: { raw?: unknown }) => ` Spent: ${fmt(ctx.raw as number)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: chartColors.grid },
        ticks: { color: chartColors.text, font: { size: 11, family: "'Plus Jakarta Sans'" } },
        border: { display: false },
      },
      y: {
        grid: { color: chartColors.grid },
        ticks: {
          color: chartColors.text,
          font: { size: 11, family: "'Plus Jakarta Sans'" },
          callback: (value: string | number) => `${settings.currencySymbol}${Number(value).toLocaleString()}`,
        },
        border: { display: false },
      },
    },
  };

  const barData = {
    labels: dailySpending.labels,
    datasets: [{
      label: 'Daily Spending',
      data: dailySpending.data,
      backgroundColor: chartColors.barBg,
      hoverBackgroundColor: chartColors.barHover,
      borderRadius: 5,
      borderSkipped: false,
      barThickness: dailySpending.labels.length > 20 ? 8 : 12,
    }],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipBase,
        callbacks: {
          title: (ctx: Array<{ label?: string }>) => `Day ${ctx[0].label}`,
          label: (ctx: { raw?: unknown }) => ` Spent: ${fmt(ctx.raw as number)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: chartColors.text,
          font: { size: 10, family: "'Plus Jakarta Sans'" },
          maxTicksLimit: 15,
        },
        border: { display: false },
      },
      y: {
        grid: { color: chartColors.grid },
        ticks: {
          color: chartColors.text,
          font: { size: 11, family: "'Plus Jakarta Sans'" },
          callback: (value: string | number) => `${settings.currencySymbol}${Number(value).toLocaleString()}`,
        },
        border: { display: false },
      },
    },
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Insights into your spending patterns</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
        {[
          { label: 'Average Transaction', value: fmt(stats.avg) },
          { label: 'Highest Expense', value: fmt(stats.highest) },
          { label: 'Lowest Expense', value: fmt(stats.lowest) },
          { label: 'Daily Average (This Month)', value: fmt(stats.dailyAvg) },
        ].map((s, i) => (
          <div key={s.label} className={`stat-card animate-in stagger-${i + 1}`}>
            <span className="stat-card-label">{s.label}</span>
            <div className="stat-card-value" style={{ fontSize: 24, marginTop: 8 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="content-grid">
        {/* Monthly Trend */}
        <div className="card content-grid-full animate-in" style={{ animationDelay: '0.25s' }}>
          <div className="card-header">
            <h3 className="card-title">Monthly Spending Trend</h3>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Last 12 months</span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Line data={lineData} options={lineOptions} />
            </div>
          </div>
        </div>

        {/* Category Doughnut */}
        <div className="card animate-in" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <h3 className="card-title">By Category</h3>
          </div>
          <div className="card-body">
            <div className="chart-container-pie">
              {categoryData.data.length > 0 ? (
                <Doughnut data={doughnutData} options={doughnutOptions} />
              ) : (
                <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>No data</p>
              )}
            </div>
            {/* Legend */}
            <div style={{ marginTop: 'var(--space-5)', display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
              {categoryData.labels.map((label, i) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: categoryData.colors[i],
                  }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Spending Bar */}
        <div className="card animate-in" style={{ animationDelay: '0.35s' }}>
          <div className="card-header">
            <h3 className="card-title">Daily Spending</h3>
            <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>This month</span>
          </div>
          <div className="card-body">
            <div className="chart-container">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
