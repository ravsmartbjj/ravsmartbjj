import React, { useState, useEffect } from 'react';
import {
  Transaction,
  Category,
  TransactionType,
  NatureType,
  PaymentStatus,
  PaymentMethod,
  CurrencyCode,
} from '../types';
import { PAYMENT_METHOD_LABELS, CURRENCY_OPTIONS } from '../utils/formatters';
import { X, Save, PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transactionData: Omit<Transaction, 'id'> | Transaction) => void;
  categories: Category[];
  initialData?: Transaction | null;
  defaultMonth: number;
  defaultYear: number;
  currency: CurrencyCode;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  initialData,
  defaultMonth,
  defaultYear,
  currency,
}) => {
  // Compute default date YYYY-MM-DD
  const getDefaultDate = () => {
    const today = new Date();
    const yr = defaultYear || today.getFullYear();
    const mo = defaultMonth !== -1 ? defaultMonth : today.getMonth();
    const day = String(today.getDate()).padStart(2, '0');
    const monthStr = String(mo + 1).padStart(2, '0');
    return `${yr}-${monthStr}-${day}`;
  };

  const [type, setType] = useState<TransactionType>('despesa');
  const [date, setDate] = useState<string>(getDefaultDate());
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [nature, setNature] = useState<NatureType>('variavel');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<PaymentStatus>('pago');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [recurring, setRecurring] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setDate(initialData.date);
      setDescription(initialData.description);
      setCategoryId(initialData.categoryId);
      setNature(initialData.nature);
      setAmount(initialData.amount.toString());
      setStatus(initialData.status);
      setPaymentMethod(initialData.paymentMethod);
      setRecurring(initialData.recurring || false);
      setNotes(initialData.notes || '');
    } else {
      setType('despesa');
      setDate(getDefaultDate());
      setDescription('');
      setCategoryId(categories.length > 0 ? categories[0].id : '');
      setNature('variavel');
      setAmount('');
      setStatus('pago');
      setPaymentMethod('pix');
      setRecurring(false);
      setNotes('');
    }
  }, [initialData, isOpen]);

  // When type changes, auto select income category if receita
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'receita') {
      const receitaCat = categories.find((c) => c.id === 'receitas');
      if (receitaCat) setCategoryId(receitaCat.id);
    } else {
      const firstExpenseCat = categories.find((c) => c.id !== 'receitas');
      if (firstExpenseCat) setCategoryId(firstExpenseCat.id);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || parseFloat(amount) <= 0) {
      return;
    }

    const numericAmount = Math.abs(parseFloat(amount.replace(',', '.')));

    if (initialData) {
      onSave({
        ...initialData,
        type,
        date,
        description: description.trim(),
        categoryId: categoryId || categories[0].id,
        nature,
        amount: numericAmount,
        status,
        paymentMethod,
        recurring,
        notes: notes.trim(),
      });
    } else {
      onSave({
        type,
        date,
        description: description.trim(),
        categoryId: categoryId || categories[0].id,
        nature,
        amount: numericAmount,
        status,
        paymentMethod,
        recurring,
        notes: notes.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <div
              className={`p-2 rounded-xl text-white ${
                type === 'receita' ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {type === 'receita' ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <ArrowDownRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {initialData ? 'Editar Lançamento' : 'Novo Lançamento'}
              </h3>
              <p className="text-xs text-slate-500">
                Insira as informações do custo ou receita doméstica
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            
            {/* Type Selector (Receita vs Despesa) */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeChange('despesa')}
                className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                  type === 'despesa'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ArrowDownRight className="w-4 h-4" />
                <span>Despesa (Gasto)</span>
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange('receita')}
                className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                  type === 'receita'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Receita (Entrada)</span>
              </button>
            </div>

            {/* Description & Amount */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Descrição <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Supermercado, Aluguel, Luz..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Valor ({CURRENCY_OPTIONS[currency]?.symbol || 'R$'}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Date & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Data</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Categoria</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Nature & Payment Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Natureza</label>
                <select
                  value={nature}
                  onChange={(e) => setNature(e.target.value as NatureType)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="fixa">Gasto / Receita Fixa</option>
                  <option value="variavel">Gasto / Receita Variável</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Forma de Pagamento</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status & Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Status</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus('pago')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                      status === 'pago'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {type === 'receita' ? 'Recebido' : 'Pago'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('pendente')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                      status === 'pendente'
                        ? 'bg-amber-50 border-amber-300 text-amber-700'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    Pendente
                  </button>
                </div>
              </div>

              {/* Recurring Checkbox */}
              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="recurring-check"
                  checked={recurring}
                  onChange={(e) => setRecurring(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                />
                <label htmlFor="recurring-check" className="text-xs font-medium text-slate-700 cursor-pointer">
                  Conta Recorrente (Repete todo mês)
                </label>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Observações (Opcional)</label>
              <textarea
                rows={2}
                placeholder="Detalhes adicionais, número de parcelas, comprovante..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </div>

          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Lançamento</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
