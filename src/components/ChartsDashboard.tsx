import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Transaction, Category, CurrencyCode } from '../types';
import { formatCurrency, CURRENCY_OPTIONS } from '../utils/formatters';
import { PieChart as PieChartIcon, BarChart3, ShieldAlert, Sparkles, ChevronRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface ChartsDashboardProps {
  transactions: Transaction[];
  categories: Category[];
  selectedMonth: number; // -1 for all, or 0-11
  selectedYear: number;
  currency: CurrencyCode;
  onSelectCategory?: (category: Category) => void;
}

export const ChartsDashboard: React.FC<ChartsDashboardProps> = ({
  transactions,
  categories,
  selectedMonth,
  selectedYear,
  currency,
  onSelectCategory,
}) => {
  const { t, tShortMonth } = useLanguage();
  const [activeTab, setActiveTab] = useState<'categorias' | 'evolucao' | 'metas' | 'natureza'>('categorias');

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Filter transactions for current view scope
  const filteredTx = transactions.filter((tx) => {
    const txDate = new Date(tx.date);
    const txYear = txDate.getFullYear();
    const txMonth = txDate.getMonth();

    const matchesYear = txYear === selectedYear;
    const matchesMonth = selectedMonth === -1 || txMonth === selectedMonth;

    return matchesYear && matchesMonth;
  });

  // --- 1. Category Breakdown Data ---
  const expensesByCategory: Record<string, number> = {};
  filteredTx
    .filter((t) => t.type === 'despesa')
    .forEach((t) => {
      expensesByCategory[t.categoryId] = (expensesByCategory[t.categoryId] || 0) + t.amount;
    });

  const totalExpenseSum = Object.values(expensesByCategory).reduce((a, b) => a + b, 0);

  const pieChartData = Object.entries(expensesByCategory)
    .map(([catId, amount]) => {
      const cat = categoryMap.get(catId);
      return {
        id: catId,
        name: cat ? cat.name : 'Outros',
        value: amount,
        color: cat ? cat.color : '#64748b',
        percent: totalExpenseSum > 0 ? (amount / totalExpenseSum) * 100 : 0,
      };
    })
    .sort((a, b) => b.value - a.value);

  // --- 2. Monthly Evolution Data ---
  const monthlyDataMap: Record<number, { month: string; receita: number; despesa: number; saldo: number }> = {};
  for (let m = 0; m < 12; m++) {
    monthlyDataMap[m] = {
      month: tShortMonth(m),
      receita: 0,
      despesa: 0,
      saldo: 0,
    };
  }

  transactions
    .filter((tx) => new Date(tx.date).getFullYear() === selectedYear)
    .forEach((tx) => {
      const m = new Date(tx.date).getMonth();
      if (tx.type === 'receita') {
        monthlyDataMap[m].receita += tx.amount;
      } else {
        monthlyDataMap[m].despesa += tx.amount;
      }
    });

  const monthlyChartData = Object.values(monthlyDataMap).map((item) => ({
    ...item,
    saldo: item.receita - item.despesa,
  }));

  // --- 3. Category Budget vs Actual Data ---
  const budgetComparisonData = categories
    .filter((c) => c.monthlyBudget > 0)
    .map((c) => {
      const spent = expensesByCategory[c.id] || 0;
      const budget = c.monthlyBudget;
      const percent = Math.round((spent / budget) * 100);
      return {
        name: c.name,
        spent,
        budget,
        percent,
        color: c.color,
      };
    })
    .sort((a, b) => b.percent - a.percent);

  // --- 4. Fixed vs Variable Data ---
  let fixedSum = 0;
  let variableSum = 0;
  filteredTx
    .filter((t) => t.type === 'despesa')
    .forEach((t) => {
      if (t.nature === 'fixa') fixedSum += t.amount;
      else variableSum += t.amount;
    });

  const natureData = [
    { name: t.natureFixed, value: fixedSum, color: '#3b82f6' },
    { name: t.natureVariable, value: variableSum, color: '#a855f7' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs mb-6 overflow-hidden">
      
      {/* Tabs Bar */}
      <div className="px-4 pt-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            onClick={() => setActiveTab('categorias')}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'categorias'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <PieChartIcon className="w-4 h-4" />
            <span>{t.tabCategories}</span>
          </button>

          <button
            onClick={() => setActiveTab('evolucao')}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'evolucao'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>{t.tabEvolution}</span>
          </button>

          <button
            onClick={() => setActiveTab('metas')}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'metas'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{t.tabLimits}</span>
          </button>

          <button
            onClick={() => setActiveTab('natureza')}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'natureza'
                ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.tabNature}</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas Body */}
      <div className="p-4 sm:p-6 min-h-[340px] flex items-center justify-center">
        
        {/* TAB 1: Categorias (Pie / Donut) */}
        {activeTab === 'categorias' && (
          <div className="w-full">
            {pieChartData.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                {t.noTransactionsFound}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Recharts Donut */}
                <div className="lg:col-span-7 h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number) => [formatCurrency(val, currency), t.typeExpense]}
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Category List & Breakdown */}
                <div className="lg:col-span-5 max-h-[280px] overflow-y-auto space-y-2 pr-2">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {t.expenseBreakdown}
                    </h4>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      {t.clickForDetails}
                    </span>
                  </div>
                  {pieChartData.map((item) => {
                    const cat = categoryMap.get(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (cat && onSelectCategory) onSelectCategory(cat);
                        }}
                        className="w-full text-left flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/80 hover:border-emerald-300 transition-all border border-slate-200/80 cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center space-x-2.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 group-hover:scale-125 transition-transform"
                            style={{ backgroundColor: item.color }}
                          ></span>
                          <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-900 truncate max-w-[140px]">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <div>
                            <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                              {formatCurrency(item.value, currency)}
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium">
                              {item.percent.toFixed(1)}% {t.shareOfTotal}
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </button>
                    );
                  })}
                </div>

              </div>
            )}
          </div>
        )}

        {/* TAB 2: Evolução Mensal (Bar Chart) */}
        {activeTab === 'evolucao' && (
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyChartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(v) => `${CURRENCY_OPTIONS[currency]?.symbol || '$'}${v}`}
                />
                <Tooltip
                  formatter={(val: number) => [formatCurrency(val, currency)]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="receita" name={t.typeIncome} fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="despesa" name={t.typeExpense} fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* TAB 3: Consumo vs Teto por Categoria */}
        {activeTab === 'metas' && (
          <div className="w-full space-y-4">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              {t.tabLimits}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {budgetComparisonData.map((item) => {
                const isDanger = item.percent >= 100;
                const isWarning = item.percent >= 80 && item.percent < 100;
                const cat = categories.find((c) => c.name === item.name);

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      if (cat && onSelectCategory) onSelectCategory(cat);
                    }}
                    className="p-3.5 bg-slate-50 hover:bg-slate-100/90 rounded-xl border border-slate-200 hover:border-slate-300 flex flex-col justify-between text-left transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                        {item.name}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          isDanger
                            ? 'bg-rose-100 text-rose-700'
                            : isWarning
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {item.percent}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-2 my-1.5 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          isDanger
                            ? 'bg-rose-500'
                            : isWarning
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, item.percent)}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-medium">
                      <span>{formatCurrency(item.spent, currency)}</span>
                      <span>{t.limitHeader}: {formatCurrency(item.budget, currency)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: Fixas vs Variáveis */}
        {activeTab === 'natureza' && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={natureData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    dataKey="value"
                  >
                    {natureData.map((entry, index) => (
                      <Cell key={`nature-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => [formatCurrency(val, currency)]} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 uppercase">
                    {t.natureFixed}
                  </span>
                  <span className="text-base font-bold text-blue-700">
                    {formatCurrency(fixedSum, currency)}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 uppercase">
                    {t.natureVariable}
                  </span>
                  <span className="text-base font-bold text-purple-700">
                    {formatCurrency(variableSum, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
