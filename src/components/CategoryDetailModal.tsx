import React, { useState } from 'react';
import { Category, Transaction, CurrencyCode } from '../types';
import { formatCurrency, formatDateBR, PAYMENT_METHOD_LABELS } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { X, CheckCircle2, Clock, AlertTriangle, Layers, Tag } from 'lucide-react';

interface CategoryDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: Category | null;
  transactions: Transaction[];
  selectedMonthName: string;
  currency: CurrencyCode;
}

export const CategoryDetailModal: React.FC<CategoryDetailModalProps> = ({
  isOpen,
  onClose,
  category,
  transactions,
  selectedMonthName,
  currency,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pago' | 'pendente'>('all');

  if (!isOpen || !category) return null;

  // Filter transactions belonging to this category
  const categoryTxs = transactions.filter((t) => t.categoryId === category.id);
  const totalSpent = categoryTxs.reduce((acc, t) => acc + t.amount, 0);
  const budget = category.monthlyBudget || 0;
  const remaining = budget - totalSpent;
  const isOver = budget > 0 && totalSpent > budget;

  const paidTxs = categoryTxs.filter((t) => t.status === 'pago');
  const pendingTxs = categoryTxs.filter((t) => t.status === 'pendente');

  const paidAmount = paidTxs.reduce((acc, t) => acc + t.amount, 0);
  const pendingAmount = pendingTxs.reduce((acc, t) => acc + t.amount, 0);

  const displayedTxs = categoryTxs.filter((t) => {
    if (statusFilter === 'pago') return t.status === 'pago';
    if (statusFilter === 'pendente') return t.status === 'pendente';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div
              className="p-3 rounded-xl text-white shadow-xs"
              style={{ backgroundColor: category.color }}
            >
              <CategoryIcon iconName={category.icon} className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  {category.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 capitalize">
                  {category.nature}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Detalhamento dos lançamentos e consumo em {selectedMonthName}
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
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-slate-50/50">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Total Spent */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase">Total Gasto ({selectedMonthName})</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(totalSpent, currency)}
              </div>
              <p className="text-xs text-slate-500 mt-1">{categoryTxs.length} lançamento(s)</p>
            </div>

            {/* Budget vs Remaining */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase">Teto (Orçamento)</span>
              <div className="text-xl font-bold text-slate-800 mt-1">
                {budget > 0 ? formatCurrency(budget, currency) : 'Sem teto'}
              </div>
              {budget > 0 ? (
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className={isOver ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>
                    {isOver ? `Excedido em ${formatCurrency(Math.abs(remaining), currency)}` : `Sobra: ${formatCurrency(remaining, currency)}`}
                  </span>
                  <span className="text-slate-400 font-medium">
                    {((totalSpent / budget) * 100).toFixed(0)}%
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-400 mt-1">Categoria sem limite estipulado</p>
              )}
            </div>

            {/* Paid vs Pending */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 uppercase">Status do Pagamento</span>
              <div className="mt-1 space-y-1 text-xs">
                <div className="flex items-center justify-between text-emerald-700 font-semibold">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Pago:
                  </span>
                  <span>{formatCurrency(paidAmount, currency)}</span>
                </div>
                <div className="flex items-center justify-between text-amber-700 font-semibold">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Pendente:
                  </span>
                  <span>{formatCurrency(pendingAmount, currency)}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Over-budget alert banner if applicable */}
          {isOver && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2.5 text-xs text-rose-800 font-medium">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>
                Atenção: Os gastos nesta categoria ultrapassaram a meta em <strong>{formatCurrency(Math.abs(remaining), currency)}</strong>.
              </span>
            </div>
          )}

          {/* Transactions List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                Lançamentos em {category.name} ({displayedTxs.length})
              </span>

              {/* Status Filter buttons */}
              <div className="flex gap-1 text-[11px]">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    statusFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  Todos ({categoryTxs.length})
                </button>
                <button
                  onClick={() => setStatusFilter('pago')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    statusFilter === 'pago' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  Pagos ({paidTxs.length})
                </button>
                <button
                  onClick={() => setStatusFilter('pendente')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    statusFilter === 'pendente' ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  Pendentes ({pendingTxs.length})
                </button>
              </div>
            </div>

            {displayedTxs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Nenhum lançamento encontrado nesta categoria para o filtro selecionado.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200 uppercase">
                      <th className="py-2.5 px-4">Data</th>
                      <th className="py-2.5 px-4">Descrição</th>
                      <th className="py-2.5 px-4">Forma de Pagamento</th>
                      <th className="py-2.5 px-4 text-right">Valor</th>
                      <th className="py-2.5 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {displayedTxs.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                          {formatDateBR(tx.date)}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {tx.description}
                          {tx.notes && (
                            <span className="block text-[10px] text-slate-400 font-normal">{tx.notes}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 font-medium">
                          {PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-slate-900">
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg text-xs shadow-xs transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
