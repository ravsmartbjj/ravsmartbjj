import React from 'react';
import { Transaction, Category, MonthlySummary, CurrencyCode } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Lightbulb, AlertTriangle, CheckCircle, TrendingDown, DollarSign } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface InsightsPanelProps {
  summary: MonthlySummary;
  transactions: Transaction[];
  categories: Category[];
  selectedMonthName: string;
  currency: CurrencyCode;
  onSelectCategory?: (category: Category) => void;
  onOpenKpiDetail?: (kpi: 'receitas' | 'despesas' | 'saldo' | 'budget') => void;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  summary,
  transactions,
  categories,
  selectedMonthName,
  currency,
  onSelectCategory,
  onOpenKpiDetail,
}) => {
  const { t } = useLanguage();
  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Find category with highest spending
  const expensesByCategory: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'despesa')
    .forEach((t) => {
      expensesByCategory[t.categoryId] = (expensesByCategory[t.categoryId] || 0) + t.amount;
    });

  let topCategoryId = '';
  let topCategoryName = '';
  let topCategoryAmount = 0;
  Object.entries(expensesByCategory).forEach(([catId, amount]) => {
    if (amount > topCategoryAmount) {
      topCategoryAmount = amount;
      topCategoryId = catId;
      topCategoryName = categoryMap.get(catId)?.name || 'Outros';
    }
  });

  // Find categories over budget
  const overBudgetCategories = categories
    .filter((c) => c.monthlyBudget > 0)
    .map((c) => {
      const spent = expensesByCategory[c.id] || 0;
      return {
        name: c.name,
        spent,
        budget: c.monthlyBudget,
        diff: spent - c.monthlyBudget,
      };
    })
    .filter((c) => c.diff > 0);

  const topCategoryShare =
    summary.totalExpense > 0 ? ((topCategoryAmount / summary.totalExpense) * 100).toFixed(1) : '0';

  const topCategoryObj = topCategoryId ? categoryMap.get(topCategoryId) : null;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-xl p-5 text-white shadow-md mb-6 border border-slate-700">
      <div className="flex items-center space-x-2.5 mb-3">
        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            {t.insightsTitle} - {selectedMonthName}
          </h3>
          <p className="text-xs text-slate-400">
            {t.insightsSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        
        {/* Insight 1: Maior Categoria de Custo */}
        <button
          type="button"
          onClick={() => {
            if (topCategoryObj && onSelectCategory) {
              onSelectCategory(topCategoryObj);
            } else if (onOpenKpiDetail) {
              onOpenKpiDetail('despesas');
            }
          }}
          className="text-left p-3.5 bg-slate-800/80 hover:bg-slate-700/90 rounded-xl border border-slate-700 hover:border-amber-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{t.highestCostCenter}</span>
            <TrendingDown className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-sm font-bold text-amber-300 truncate group-hover:text-amber-200">
            {topCategoryName || 'Nenhum gasto'}
          </div>
          <div className="text-xs text-slate-300 mt-1 font-medium">
            {formatCurrency(topCategoryAmount, currency)}{' '}
            <span className="text-slate-400">({topCategoryShare}% {t.totalExpenseShare})</span>
          </div>
        </button>

        {/* Insight 2: Status do Teto */}
        <button
          type="button"
          onClick={() => onOpenKpiDetail?.('budget')}
          className="text-left p-3.5 bg-slate-800/80 hover:bg-slate-700/90 rounded-xl border border-slate-700 hover:border-rose-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{t.budgetAlerts}</span>
            {overBudgetCategories.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            )}
          </div>
          {overBudgetCategories.length > 0 ? (
            <div>
              <div className="text-xs font-bold text-rose-400">
                {overBudgetCategories.length} {t.kpiOverBudget}
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                {overBudgetCategories.map((c) => c.name).join(', ')}
              </div>
            </div>
          ) : (
            <div>
              <div className="text-xs font-bold text-emerald-400">{t.noExceededBudgets}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {t.kpiUnderBudget}
              </div>
            </div>
          )}
        </button>

        {/* Insight 3: Capacidade de Reserva de Emergência / Pendências */}
        <button
          type="button"
          onClick={() => onOpenKpiDetail?.('saldo')}
          className="text-left p-3.5 bg-slate-800/80 hover:bg-slate-700/90 rounded-xl border border-slate-700 hover:border-emerald-500/50 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{t.estimatedSavings}</span>
            <DollarSign className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-sm font-bold text-emerald-400 group-hover:text-emerald-300">
            {formatCurrency(summary.balance, currency)}
          </div>
          <div className="text-xs text-slate-300 mt-1">
            {summary.pendingExpense > 0 ? (
              <span>
                {t.statusPending}: <strong className="text-amber-300">{formatCurrency(summary.pendingExpense, currency)}</strong>
              </span>
            ) : (
              <span>{t.kpiUnderBudget}</span>
            )}
          </div>
        </button>

      </div>
    </div>
  );
};
