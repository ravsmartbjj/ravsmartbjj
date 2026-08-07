import React, { useState, useMemo } from 'react';
import {
  Transaction,
  Category,
  FilterOptions,
  PaymentStatus,
  TransactionType,
  NatureType,
  CurrencyCode,
} from '../types';
import {
  formatCurrency,
  formatDateBR,
  CURRENCY_OPTIONS,
} from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import {
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle,
  Clock,
  Trash2,
  Edit2,
  Copy,
  Plus,
  Tag,
  CheckSquare,
  Square,
  AlertCircle,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface SpreadsheetTableProps {
  transactions: Transaction[];
  categories: Category[];
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  currency: CurrencyCode;
  onToggleStatus: (id: string) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onDuplicateTransaction: (tx: Transaction) => void;
  onOpenNewTransaction: () => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkMarkStatus: (ids: string[], status: PaymentStatus) => void;
}

type SortField = 'date' | 'description' | 'categoryId' | 'amount' | 'status';

export const SpreadsheetTable: React.FC<SpreadsheetTableProps> = ({
  transactions,
  categories,
  filters,
  setFilters,
  currency,
  onToggleStatus,
  onEditTransaction,
  onDeleteTransaction,
  onDuplicateTransaction,
  onOpenNewTransaction,
  onBulkDelete,
  onBulkMarkStatus,
}) => {
  const { t, tPaymentMethod } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  // Handle Sort Toggle
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter & Sort Transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        const txDate = new Date(tx.date);
        const txYear = txDate.getFullYear();
        const txMonth = txDate.getMonth();

        // Period filter
        if (filters.year !== txYear) return false;
        if (filters.month !== -1 && filters.month !== txMonth) return false;

        // Category filter
        if (filters.categoryId !== 'all' && tx.categoryId !== filters.categoryId)
          return false;

        // Type filter
        if (filters.type !== 'all' && tx.type !== filters.type) return false;

        // Nature filter
        if (filters.nature !== 'all' && tx.nature !== filters.nature) return false;

        // Status filter
        if (filters.status !== 'all' && tx.status !== filters.status) return false;

        // Search query
        if (filters.searchQuery.trim() !== '') {
          const q = filters.searchQuery.toLowerCase();
          const descMatch = tx.description.toLowerCase().includes(q);
          const notesMatch = (tx.notes || '').toLowerCase().includes(q);
          const categoryName = categoryMap.get(tx.categoryId)?.name.toLowerCase() || '';
          const catMatch = categoryName.includes(q);
          if (!descMatch && !notesMatch && !catMatch) return false;
        }

        return true;
      })
      .sort((a, b) => {
        let comp = 0;
        if (sortField === 'date') {
          comp = a.date.localeCompare(b.date);
        } else if (sortField === 'amount') {
          comp = a.amount - b.amount;
        } else if (sortField === 'description') {
          comp = a.description.localeCompare(b.description);
        } else if (sortField === 'categoryId') {
          const nameA = categoryMap.get(a.categoryId)?.name || '';
          const nameB = categoryMap.get(b.categoryId)?.name || '';
          comp = nameA.localeCompare(nameB);
        } else if (sortField === 'status') {
          comp = a.status.localeCompare(b.status);
        }

        return sortOrder === 'asc' ? comp : -comp;
      });
  }, [transactions, filters, sortField, sortOrder, categoryMap]);

  // Calculate Filtered Totals
  const { totalFilteredIncome, totalFilteredExpense, filteredBalance } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.type === 'receita') inc += tx.amount;
      else exp += tx.amount;
    });
    return {
      totalFilteredIncome: inc,
      totalFilteredExpense: exp,
      filteredBalance: inc - exp,
    };
  }, [filteredTransactions]);

  // Bulk selection toggles
  const handleSelectAll = () => {
    if (selectedIds.length === filteredTransactions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTransactions.map((t) => t.id));
    }
  };

  const handleToggleRowSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      
      {/* 1. Filter & Search Controls Bar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 space-y-3">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={filters.searchQuery}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
              }
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-2xs"
            />
          </div>

          {/* Quick Count & Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenNewTransaction}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.newTransaction}</span>
            </button>
          </div>

        </div>

        {/* Dropdown Filters Row */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
          <div className="flex items-center space-x-1 font-semibold text-slate-500 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>{t.filterCategory}:</span>
          </div>

          {/* Category Filter */}
          <select
            value={filters.categoryId}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, categoryId: e.target.value }))
            }
            className="bg-white border border-slate-300 rounded-md py-1 px-2.5 text-xs text-slate-700 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t.allCategories}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={filters.type}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                type: e.target.value as 'all' | TransactionType,
              }))
            }
            className="bg-white border border-slate-300 rounded-md py-1 px-2.5 text-xs text-slate-700 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t.typeAll}</option>
            <option value="despesa">{t.typeExpense}</option>
            <option value="receita">{t.typeIncome}</option>
          </select>

          {/* Nature Filter */}
          <select
            value={filters.nature}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                nature: e.target.value as 'all' | NatureType,
              }))
            }
            className="bg-white border border-slate-300 rounded-md py-1 px-2.5 text-xs text-slate-700 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t.natureAll}</option>
            <option value="fixa">{t.natureFixed}</option>
            <option value="variavel">{t.natureVariable}</option>
          </select>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value as 'all' | PaymentStatus,
              }))
            }
            className="bg-white border border-slate-300 rounded-md py-1 px-2.5 text-xs text-slate-700 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">{t.statusAll}</option>
            <option value="pago">{t.statusPaid}</option>
            <option value="pendente">{t.statusPending}</option>
          </select>

          {/* Clear Filters Button */}
          {(filters.categoryId !== 'all' ||
            filters.type !== 'all' ||
            filters.nature !== 'all' ||
            filters.status !== 'all' ||
            filters.searchQuery !== '') && (
            <button
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  categoryId: 'all',
                  type: 'all',
                  nature: 'all',
                  status: 'all',
                  searchQuery: '',
                }))
              }
              className="text-xs text-rose-600 hover:text-rose-800 underline ml-2 font-medium cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Bulk Action Bar (When rows are selected) */}
        {selectedIds.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center space-x-2">
              <span className="font-bold">{selectedIds.length} selecionado(s)</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onBulkMarkStatus(selectedIds, 'pago')}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-md shadow-2xs cursor-pointer"
              >
                {t.markPaid}
              </button>
              <button
                onClick={() => onBulkMarkStatus(selectedIds, 'pendente')}
                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-md shadow-2xs cursor-pointer"
              >
                {t.markPending}
              </button>
              <button
                onClick={() => {
                  onBulkDelete(selectedIds);
                  setSelectedIds([]);
                }}
                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-md shadow-2xs cursor-pointer"
              >
                {t.delete}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 2. Spreadsheet Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-3 px-3 w-10 text-center">
                <button
                  onClick={handleSelectAll}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {selectedIds.length === filteredTransactions.length &&
                  filteredTransactions.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>

              <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('date')}>
                <div className="flex items-center space-x-1">
                  <span>{t.colDate}</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('description')}>
                <div className="flex items-center space-x-1">
                  <span>{t.colDescription}</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('categoryId')}>
                <div className="flex items-center space-x-1">
                  <span>{t.colCategory}</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th className="py-3 px-3">
                <span>{t.colNature} / {t.colPaymentMethod}</span>
              </th>

              <th
                className="py-3 px-3 text-right cursor-pointer select-none"
                onClick={() => handleSort('amount')}
              >
                <div className="flex items-center justify-end space-x-1">
                  <span>{t.colAmount} ({CURRENCY_OPTIONS[currency]?.symbol || 'R$'})</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                className="py-3 px-3 text-center cursor-pointer select-none"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center justify-center space-x-1">
                  <span>{t.colStatus}</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th className="py-3 px-3 text-center w-24">{t.colActions}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  {t.noTransactionsFound}
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx, index) => {
                const category = categoryMap.get(tx.categoryId);
                const isSelected = selectedIds.includes(tx.id);

                return (
                  <tr
                    key={tx.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      isSelected ? 'bg-emerald-50/40' : index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => handleToggleRowSelect(tx.id)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    {/* Date */}
                    <td className="py-2.5 px-3 font-medium whitespace-nowrap text-slate-600">
                      {formatDateBR(tx.date)}
                    </td>

                    {/* Description */}
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{tx.description}</div>
                      {tx.notes && (
                        <div className="text-[11px] text-slate-400 italic truncate max-w-xs">
                          {tx.notes}
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {category ? (
                        <div className="flex items-center space-x-2">
                          <span
                            className="p-1 rounded-md text-white shrink-0"
                            style={{ backgroundColor: category.color }}
                          >
                            <CategoryIcon name={category.icon} className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-medium text-slate-800">{category.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Sem categoria</span>
                      )}
                    </td>

                    {/* Nature & Method */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-xs uppercase ${
                            tx.nature === 'fixa'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {tx.nature === 'fixa' ? t.natureFixed : t.natureVariable}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-[11px] text-slate-500">
                          {tPaymentMethod(tx.paymentMethod)}
                        </span>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span
                        className={`font-bold text-sm ${
                          tx.type === 'receita' ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {tx.type === 'receita' ? '+' : '-'} {formatCurrency(tx.amount, currency)}
                      </span>
                    </td>

                    {/* Status Badge (Click to toggle) */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => onToggleStatus(tx.id)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          tx.status === 'pago'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {tx.status === 'pago' ? (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>{t.statusPaid}</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>{t.statusPending}</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Row Actions */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => onEditTransaction(tx)}
                          title={t.edit}
                          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDuplicateTransaction(tx)}
                          title="Duplicar"
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          title={t.delete}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Table Summary Footer */}
      <div className="bg-slate-100 p-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-700">
        <div className="flex items-center space-x-2">
          <Tag className="w-4 h-4 text-slate-500" />
          <span>{t.tableShowingItems}:</span>
          <span className="text-slate-500 font-normal">
            ({filteredTransactions.length} {filteredTransactions.length === 1 ? t.recordSingular : t.recordPlural})
          </span>
        </div>

        <div className="flex items-center space-x-6">
          <div>
            <span className="text-slate-500 font-normal">{t.typeIncome}: </span>
            <span className="text-emerald-600 font-bold">{formatCurrency(totalFilteredIncome, currency)}</span>
          </div>
          <div>
            <span className="text-slate-500 font-normal">{t.typeExpense}: </span>
            <span className="text-rose-600 font-bold">{formatCurrency(totalFilteredExpense, currency)}</span>
          </div>
          <div className="bg-white px-2.5 py-1 rounded-md border border-slate-300">
            <span className="text-slate-500 font-normal">{t.tableBalanceTotal}: </span>
            <span className={`font-bold ${filteredBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatCurrency(filteredBalance, currency)}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};
