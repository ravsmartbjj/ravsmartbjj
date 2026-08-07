import React, { useState } from 'react';
import {
  MonthlySummary,
  Category,
  Transaction,
  CurrencyCode,
} from '../types';
import {
  formatCurrency,
  formatDateBR,
  PAYMENT_METHOD_LABELS,
} from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import {
  X,
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PieChart,
  DollarSign,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export type KPIType = 'receitas' | 'despesas' | 'saldo' | 'budget' | null;

interface KPIDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeKpi: KPIType;
  summary: MonthlySummary;
  categories: Category[];
  transactions: Transaction[];
  selectedMonthName: string;
  currency: CurrencyCode;
  onSelectCategory?: (category: Category) => void;
}

export const KPIDetailModal: React.FC<KPIDetailModalProps> = ({
  isOpen,
  onClose,
  activeKpi,
  summary,
  categories,
  transactions,
  selectedMonthName,
  currency,
  onSelectCategory,
}) => {
  const [tabFilter, setTabFilter] = useState<'all' | 'pago' | 'pendente'>('all');

  if (!isOpen || !activeKpi) return null;

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Income transactions
  const incomeTxs = transactions.filter((t) => t.type === 'receita');
  
  // Expense transactions
  const expenseTxs = transactions.filter((t) => t.type === 'despesa');

  // Pending transactions
  const pendingTxs = transactions.filter((t) => t.status === 'pendente');

  // Expenses grouped by Category
  const categoryExpensesMap: Record<string, number> = {};
  expenseTxs.forEach((t) => {
    categoryExpensesMap[t.categoryId] = (categoryExpensesMap[t.categoryId] || 0) + t.amount;
  });

  // Calculate budget stats
  const totalBudget = categories.reduce((acc, c) => acc + (c.monthlyBudget || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div
              className={`p-2.5 rounded-xl text-white shadow-xs ${
                activeKpi === 'receitas'
                  ? 'bg-emerald-600'
                  : activeKpi === 'despesas'
                  ? 'bg-rose-600'
                  : activeKpi === 'saldo'
                  ? summary.balance >= 0
                    ? 'bg-emerald-600'
                    : 'bg-rose-600'
                  : 'bg-amber-600'
              }`}
            >
              {activeKpi === 'receitas' && <TrendingUp className="w-6 h-6" />}
              {activeKpi === 'despesas' && <TrendingDown className="w-6 h-6" />}
              {activeKpi === 'saldo' && <Wallet className="w-6 h-6" />}
              {activeKpi === 'budget' && <Clock className="w-6 h-6" />}
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {activeKpi === 'receitas' && `Detalhamento das Receitas (${selectedMonthName})`}
                {activeKpi === 'despesas' && `Detalhamento das Despesas (${selectedMonthName})`}
                {activeKpi === 'saldo' && `Demonstrativo do Saldo Líquido (${selectedMonthName})`}
                {activeKpi === 'budget' && `Teto de Gastos x Real & Contas Pendentes`}
              </h2>
              <p className="text-xs text-slate-500">
                Análise minuciosa e registros individuais de {selectedMonthName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">
          
          {/* ===================== 1. RECEITAS DETAIL ===================== */}
          {activeKpi === 'receitas' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Total Recebido</span>
                  <div className="text-2xl font-bold text-emerald-600 mt-1">
                    {formatCurrency(summary.totalIncome, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{incomeTxs.length} lançamento(s)</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Confirmados</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {formatCurrency(
                      incomeTxs.filter((t) => t.status === 'pago').reduce((a, b) => a + b.amount, 0),
                      currency
                    )}
                  </div>
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Entradas liquidadas
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Pendente de Recebimento</span>
                  <div className="text-2xl font-bold text-amber-600 mt-1">
                    {formatCurrency(
                      incomeTxs.filter((t) => t.status === 'pendente').reduce((a, b) => a + b.amount, 0),
                      currency
                    )}
                  </div>
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5" /> A receber no mês
                  </p>
                </div>
              </div>

              {/* Income List Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold text-xs text-slate-700 uppercase tracking-wider">
                  Lista de Entradas e Receitas
                </div>
                {incomeTxs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    Nenhuma receita lançada para este período.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200 uppercase">
                          <th className="py-2.5 px-4">Data</th>
                          <th className="py-2.5 px-4">Descrição</th>
                          <th className="py-2.5 px-4">Categoria</th>
                          <th className="py-2.5 px-4">Forma</th>
                          <th className="py-2.5 px-4 text-right">Valor</th>
                          <th className="py-2.5 px-4 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {incomeTxs.map((tx) => {
                          const cat = categoryMap.get(tx.categoryId);
                          return (
                            <tr key={tx.id} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                                {formatDateBR(tx.date)}
                              </td>
                              <td className="py-2.5 px-4 font-semibold text-slate-900">
                                {tx.description}
                                {tx.notes && <span className="block text-[10px] text-slate-400 font-normal">{tx.notes}</span>}
                              </td>
                              <td className="py-2.5 px-4">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-700">
                                  {cat && <CategoryIcon iconName={cat.icon} className="w-3 h-3" />}
                                  {cat?.name || 'Sem Categoria'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-slate-600">
                                {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                              </td>
                              <td className="py-2.5 px-4 text-right font-bold text-emerald-600">
                                {formatCurrency(tx.amount, currency)}
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                {tx.status === 'pago' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    Recebido
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                                    Pendente
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== 2. DESPESAS DETAIL ===================== */}
          {activeKpi === 'despesas' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Total Despesas</span>
                  <div className="text-2xl font-bold text-rose-600 mt-1">
                    {formatCurrency(summary.totalExpense, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{expenseTxs.length} lançamento(s)</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Custos Fixos</span>
                  <div className="text-xl font-bold text-blue-600 mt-1">
                    {formatCurrency(summary.totalFixed, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {summary.totalExpense > 0
                      ? `${((summary.totalFixed / summary.totalExpense) * 100).toFixed(0)}% do total`
                      : '0%'}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Custos Variáveis</span>
                  <div className="text-xl font-bold text-purple-600 mt-1">
                    {formatCurrency(summary.totalVariable, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {summary.totalExpense > 0
                      ? `${((summary.totalVariable / summary.totalExpense) * 100).toFixed(0)}% do total`
                      : '0%'}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Pendentes de Pago</span>
                  <div className="text-xl font-bold text-amber-600 mt-1">
                    {formatCurrency(summary.pendingExpense, currency)}
                  </div>
                  <p className="text-xs text-amber-600 mt-1 font-medium">A pagar neste mês</p>
                </div>
              </div>

              {/* Expense Category Breakdown */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <PieChart className="w-4 h-4 text-emerald-600" />
                    Consumo por Categoria
                  </h3>
                  <span className="text-[10px] text-emerald-600 font-semibold">
                    Clique em qualquer grupo para ver seus lançamentos
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const spent = categoryExpensesMap[cat.id] || 0;
                    if (spent === 0 && (cat.monthlyBudget || 0) === 0) return null;
                    const pct = summary.totalExpense > 0 ? (spent / summary.totalExpense) * 100 : 0;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onSelectCategory?.(cat)}
                        className="p-3 bg-slate-50 hover:bg-emerald-50/70 rounded-xl border border-slate-200 hover:border-emerald-300 flex items-center justify-between text-left transition-all cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="p-2 rounded-lg text-white shadow-xs group-hover:scale-105 transition-transform" style={{ backgroundColor: cat.color }}>
                            <CategoryIcon iconName={cat.icon} className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">{cat.name}</p>
                            <span className="text-[10px] text-slate-500">
                              Natureza: <strong className="capitalize">{cat.nature}</strong>
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                            {formatCurrency(spent, currency)}
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {pct.toFixed(1)}% do total
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Expense List Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-700 uppercase tracking-wider">
                    Registros Individuais de Despesas
                  </span>
                  <div className="flex gap-1 text-[11px]">
                    <button
                      onClick={() => setTabFilter('all')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        tabFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      Todos ({expenseTxs.length})
                    </button>
                    <button
                      onClick={() => setTabFilter('pago')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        tabFilter === 'pago' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      Pagos
                    </button>
                    <button
                      onClick={() => setTabFilter('pendente')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        tabFilter === 'pendente' ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      Pendentes
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200 uppercase">
                        <th className="py-2.5 px-4">Data</th>
                        <th className="py-2.5 px-4">Descrição</th>
                        <th className="py-2.5 px-4">Categoria</th>
                        <th className="py-2.5 px-4">Natureza</th>
                        <th className="py-2.5 px-4">Forma</th>
                        <th className="py-2.5 px-4 text-right">Valor</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {expenseTxs
                        .filter((t) => (tabFilter === 'all' ? true : t.status === tabFilter))
                        .map((tx) => {
                          const cat = categoryMap.get(tx.categoryId);
                          return (
                            <tr key={tx.id} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                                {formatDateBR(tx.date)}
                              </td>
                              <td className="py-2.5 px-4 font-semibold text-slate-900">
                                {tx.description}
                                {tx.notes && <span className="block text-[10px] text-slate-400 font-normal">{tx.notes}</span>}
                              </td>
                              <td className="py-2.5 px-4">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-700">
                                  {cat && <CategoryIcon iconName={cat.icon} className="w-3 h-3" />}
                                  {cat?.name || 'Sem Categoria'}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 capitalize text-slate-600 font-medium">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  tx.nature === 'fixa' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                                }`}>
                                  {tx.nature}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-slate-600">
                                {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                              </td>
                              <td className="py-2.5 px-4 text-right font-bold text-rose-600">
                                {formatCurrency(tx.amount, currency)}
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                {tx.status === 'pago' ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    Pago
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                                    Pendente
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== 3. SALDO DETAIL ===================== */}
          {activeKpi === 'saldo' && (
            <div className="space-y-6">
              {/* Visual Equation Banner */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
                  Fórmula do Saldo Financeiro
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center text-center">
                  {/* Receitas */}
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    <span className="text-[11px] font-semibold text-emerald-700 uppercase">Receitas Total (+)</span>
                    <div className="text-xl font-bold text-emerald-800 mt-1">
                      {formatCurrency(summary.totalIncome, currency)}
                    </div>
                  </div>

                  <div className="font-bold text-xl text-slate-400 hidden md:block">-</div>

                  {/* Despesas */}
                  <div className="bg-rose-50 p-3 rounded-xl border border-rose-200">
                    <span className="text-[11px] font-semibold text-rose-700 uppercase">Despesas Total (-)</span>
                    <div className="text-xl font-bold text-rose-800 mt-1">
                      {formatCurrency(summary.totalExpense, currency)}
                    </div>
                  </div>

                  <div className="font-bold text-xl text-slate-400 hidden md:block">=</div>

                  {/* Saldo Result */}
                  <div className={`p-3 rounded-xl border ${
                    summary.balance >= 0 ? 'bg-emerald-100 border-emerald-300' : 'bg-rose-100 border-rose-300'
                  }`}>
                    <span className="text-[11px] font-semibold text-slate-700 uppercase">Saldo Sobrado (=)</span>
                    <div className={`text-xl font-bold mt-1 ${summary.balance >= 0 ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {formatCurrency(summary.balance, currency)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span>Taxa de Reserva de Emergência Acumulada:</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${
                      summary.savingsRate >= 20
                        ? 'bg-emerald-100 text-emerald-800'
                        : summary.savingsRate > 0
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {summary.savingsRate.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 italic">
                    {summary.balance >= 0
                      ? 'Parabéns! Suas receitas superaram todas as despesas deste mês.'
                      : 'Atenção! As despesas do período superaram o total de receitas.'}
                  </p>
                </div>
              </div>

              {/* All Month Statement List */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold text-xs text-slate-700 uppercase tracking-wider">
                  Extrato Consolidado do Mês ({transactions.length} Lançamentos)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200 uppercase">
                        <th className="py-2.5 px-4">Data</th>
                        <th className="py-2.5 px-4">Descrição</th>
                        <th className="py-2.5 px-4">Tipo</th>
                        <th className="py-2.5 px-4">Categoria</th>
                        <th className="py-2.5 px-4 text-right">Valor</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {transactions.map((tx) => {
                        const cat = categoryMap.get(tx.categoryId);
                        const isInc = tx.type === 'receita';
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/80">
                            <td className="py-2.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                              {formatDateBR(tx.date)}
                            </td>
                            <td className="py-2.5 px-4 font-semibold text-slate-900">
                              {tx.description}
                            </td>
                            <td className="py-2.5 px-4 font-bold">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] ${
                                isInc ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {isInc ? '+ Receita' : '- Despesa'}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-slate-600">
                              {cat?.name || 'Sem Categoria'}
                            </td>
                            <td className={`py-2.5 px-4 text-right font-bold ${
                              isInc ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {isInc ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                tx.status === 'pago' ? 'bg-slate-100 text-slate-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {tx.status === 'pago' ? (isInc ? 'Recebido' : 'Pago') : 'Pendente'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== 4. BUDGET & PENDING DETAIL ===================== */}
          {activeKpi === 'budget' && (
            <div className="space-y-6">
              {/* Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Teto Previsto (Meta Global)</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {formatCurrency(totalBudget, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Soma dos orçamentos cadastrados</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Gasto Real Realizado</span>
                  <div className={`text-2xl font-bold mt-1 ${
                    summary.totalExpense > totalBudget && totalBudget > 0 ? 'text-rose-600' : 'text-slate-900'
                  }`}>
                    {formatCurrency(summary.totalExpense, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {totalBudget > 0
                      ? `${((summary.totalExpense / totalBudget) * 100).toFixed(0)}% do teto consumido`
                      : 'Sem teto definido'}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Sobra / Variação</span>
                  <div className={`text-2xl font-bold mt-1 ${
                    totalBudget - summary.totalExpense >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {formatCurrency(totalBudget - summary.totalExpense, currency)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {totalBudget - summary.totalExpense >= 0 ? 'Disponível no orçamento' : 'Excesso sobre o teto'}
                  </p>
                </div>
              </div>

              {/* Category-by-Category Budget Comparison Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center justify-between">
                  <span>Comparativo por Categoria (Meta x Realizado)</span>
                  <span className="text-[11px] font-normal text-slate-500">Mês de {selectedMonthName}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200 uppercase">
                        <th className="py-2.5 px-4">Categoria</th>
                        <th className="py-2.5 px-4">Natureza</th>
                        <th className="py-2.5 px-4 text-right">Teto (Meta)</th>
                        <th className="py-2.5 px-4 text-right">Realizado</th>
                        <th className="py-2.5 px-4 text-right">Sobra / Diferença</th>
                        <th className="py-2.5 px-4 text-center">% Utilizado</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {categories.map((cat) => {
                        const spent = categoryExpensesMap[cat.id] || 0;
                        const budget = cat.monthlyBudget || 0;
                        const diff = budget - spent;
                        const pct = budget > 0 ? (spent / budget) * 100 : 0;
                        const isOver = budget > 0 && spent > budget;

                        return (
                          <tr
                            key={cat.id}
                            onClick={() => onSelectCategory?.(cat)}
                            className="hover:bg-emerald-50/70 transition-colors cursor-pointer group"
                          >
                            <td className="py-2.5 px-4 font-bold text-slate-900 group-hover:text-emerald-900">
                              <span className="inline-flex items-center gap-2">
                                <span className="p-1.5 rounded-md text-white shadow-xs group-hover:scale-105 transition-transform" style={{ backgroundColor: cat.color }}>
                                  <CategoryIcon iconName={cat.icon} className="w-3.5 h-3.5" />
                                </span>
                                {cat.name}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-slate-600 capitalize font-medium">
                              {cat.nature}
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold text-slate-700">
                              {budget > 0 ? formatCurrency(budget, currency) : 'Sem teto'}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                              {formatCurrency(spent, currency)}
                            </td>
                            <td className={`py-2.5 px-4 text-right font-bold ${
                              diff >= 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {budget > 0 ? formatCurrency(diff, currency) : '-'}
                            </td>
                            <td className="py-2.5 px-4 text-center font-bold text-slate-700">
                              {budget > 0 ? `${pct.toFixed(0)}%` : 'N/A'}
                            </td>
                            <td className="py-2.5 px-4 text-center">
                              {budget === 0 ? (
                                <span className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-600 font-semibold">
                                  Livre
                                </span>
                              ) : isOver ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-rose-100 text-rose-800 font-bold">
                                  <AlertTriangle className="w-3 h-3" /> Excedido
                                </span>
                              ) : pct > 80 ? (
                                <span className="px-2 py-0.5 rounded-md text-[10px] bg-amber-100 text-amber-800 font-bold">
                                  Atenção (&gt;80%)
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                                  Dentro do Teto
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pending Bills Section */}
              <div className="bg-amber-50/70 rounded-xl border border-amber-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Contas Pendentes de Pagamento ({pendingTxs.length} itens)
                  </h3>
                  <span className="text-sm font-bold text-amber-900">
                    Total a pagar: {formatCurrency(summary.pendingExpense, currency)}
                  </span>
                </div>

                {pendingTxs.length === 0 ? (
                  <p className="text-xs text-amber-700 italic">
                    Excelente! Nenhuma conta pendente para este período.
                  </p>
                ) : (
                  <div className="bg-white rounded-lg border border-amber-200 overflow-hidden divide-y divide-slate-100">
                    {pendingTxs.map((tx) => {
                      const cat = categoryMap.get(tx.categoryId);
                      return (
                        <div key={tx.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                          <div className="flex items-center space-x-3">
                            <span className="text-slate-500 font-medium">{formatDateBR(tx.date)}</span>
                            <div>
                              <p className="font-bold text-slate-900">{tx.description}</p>
                              <span className="text-[10px] text-slate-500">
                                {cat?.name} • Forma: {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-amber-700 text-sm">
                              {formatCurrency(tx.amount, currency)}
                            </span>
                            <span className="block text-[10px] text-amber-600 font-semibold">Pendente</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Dica: Você também pode editar ou incluir novos lançamentos diretamente na tabela do aplicativo.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-xs transition-colors"
          >
            Fechar Detalhamento
          </button>
        </div>

      </div>
    </div>
  );
};
