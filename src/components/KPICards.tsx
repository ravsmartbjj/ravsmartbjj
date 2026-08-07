import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  PiggyBank,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { MonthlySummary, Category, CurrencyCode } from '../types';
import { formatCurrency } from '../utils/formatters';
import { KPIType } from './KPIDetailModal';
import { useLanguage } from '../i18n/LanguageContext';

interface KPICardsProps {
  summary: MonthlySummary;
  categories: Category[];
  selectedMonthName: string;
  currency: CurrencyCode;
  onOpenKpiDetail?: (kpi: KPIType) => void;
}

export const KPICards: React.FC<KPICardsProps> = ({
  summary,
  categories,
  selectedMonthName,
  currency,
  onOpenKpiDetail,
}) => {
  const { t } = useLanguage();

  // Calculate total monthly budget configured across all categories
  const totalCategoryBudget = categories.reduce(
    (acc, cat) => acc + (cat.monthlyBudget || 0),
    0
  );

  const budgetUsagePercent =
    totalCategoryBudget > 0
      ? Math.min(100, Math.round((summary.totalExpense / totalCategoryBudget) * 100))
      : 0;

  const isOverBudget = totalCategoryBudget > 0 && summary.totalExpense > totalCategoryBudget;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* 1. Saldo Líquido Card (First presented) */}
      <button
        type="button"
        onClick={() => onOpenKpiDetail?.('saldo')}
        className={`text-left rounded-xl p-4 border shadow-2xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden ${
          summary.balance >= 0
            ? 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-300'
            : 'bg-rose-50/50 border-rose-200 hover:border-rose-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
            {t.kpiBalance}
          </span>
          <div
            className={`p-2 rounded-lg transition-colors ${
              summary.balance >= 0
                ? 'bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white'
                : 'bg-rose-100 text-rose-700 group-hover:bg-rose-600 group-hover:text-white'
            }`}
          >
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <div
            className={`text-2xl font-bold ${
              summary.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {formatCurrency(summary.balance, currency)}
          </div>
          <p className="text-xs mt-1 text-slate-600 flex items-center gap-1 font-medium">
            <PiggyBank className="w-3.5 h-3.5 text-emerald-600" />
            {t.kpiSavings}:{' '}
            <span className="font-bold text-slate-800">
              {summary.savingsRate > 0 ? `${summary.savingsRate.toFixed(1)}%` : '0%'}
            </span>
          </p>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span>{t.kpiViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>

      {/* 2. Receitas Card */}
      <button
        type="button"
        onClick={() => onOpenKpiDetail?.('receitas')}
        className="text-left bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-emerald-700 transition-colors">
            {t.kpiIncome} ({selectedMonthName})
          </span>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
            {formatCurrency(summary.totalIncome, currency)}
          </div>
          <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {t.kpiIncomeSub}
          </p>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-emerald-600 font-medium">
          <span>{t.kpiViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>

      {/* 3. Despesas Totais Card */}
      <button
        type="button"
        onClick={() => onOpenKpiDetail?.('despesas')}
        className="text-left bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:shadow-md hover:border-rose-300 transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-rose-700 transition-colors">
            {t.kpiExpense}
          </span>
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-colors">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
            {formatCurrency(summary.totalExpense, currency)}
          </div>
          <div className="flex items-center space-x-2 mt-1 text-xs text-slate-500">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span>
            <span>{t.natureFixed}: {formatCurrency(summary.totalFixed, currency)}</span>
            <span className="text-slate-300">|</span>
            <span className="inline-block w-2 h-2 rounded-full bg-purple-500"></span>
            <span>{t.natureVariable}: {formatCurrency(summary.totalVariable, currency)}</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-rose-600 font-medium">
          <span>{t.kpiViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>

      {/* 4. Teto de Gastos & Pendências Card */}
      <button
        type="button"
        onClick={() => onOpenKpiDetail?.('budget')}
        className="text-left bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-amber-800 transition-colors">
            {t.kpiBudgetCrown}
          </span>
          <div
            className={`p-2 rounded-lg transition-colors ${
              isOverBudget
                ? 'bg-rose-100 text-rose-700 group-hover:bg-rose-600 group-hover:text-white'
                : summary.pendingExpense > 0
                ? 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white'
                : 'bg-slate-100 text-slate-600 group-hover:bg-slate-700 group-hover:text-white'
            }`}
          >
            {isOverBudget ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <Clock className="w-5 h-5" />
            )}
          </div>
        </div>
        <div className="mt-2">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900">
              {budgetUsagePercent}%
            </span>
            <span className="text-xs text-slate-500">
              Meta: {formatCurrency(totalCategoryBudget, currency)}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mt-1.5 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                isOverBudget
                  ? 'bg-rose-500'
                  : budgetUsagePercent > 80
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, budgetUsagePercent)}%` }}
            ></div>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {t.statusPending}: <strong className="text-amber-700">{formatCurrency(summary.pendingExpense, currency)}</strong>
            </span>
            {isOverBudget && (
              <span className="text-rose-600 font-semibold">{t.kpiOverBudget}</span>
            )}
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-amber-700 font-medium">
          <span>{t.kpiViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </button>

    </div>
  );
};
