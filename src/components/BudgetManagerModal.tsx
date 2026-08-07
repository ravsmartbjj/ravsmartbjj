import React, { useState } from 'react';
import { Category, CurrencyCode } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency, CURRENCY_OPTIONS } from '../utils/formatters';
import { X, Target, Save, Plus } from 'lucide-react';

interface BudgetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSaveCategories: (updated: Category[]) => void;
  currency: CurrencyCode;
}

export const BudgetManagerModal: React.FC<BudgetManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSaveCategories,
  currency,
}) => {
  const [localCategories, setLocalCategories] = useState<Category[]>(categories);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBudget, setNewCatBudget] = useState('');
  const [newCatNature, setNewCatNature] = useState<'fixa' | 'variavel'>('variavel');

  if (!isOpen) return null;

  const handleBudgetChange = (id: string, value: string) => {
    const num = parseFloat(value) || 0;
    setLocalCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, monthlyBudget: num } : c))
    );
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCategory: Category = {
      id: `custom-${Date.now()}`,
      name: newCatName.trim(),
      icon: 'Tag',
      color: '#6366f1', // Indigo
      monthlyBudget: parseFloat(newCatBudget) || 0,
      nature: newCatNature,
    };

    setLocalCategories((prev) => [...prev, newCategory]);
    setNewCatName('');
    setNewCatBudget('');
  };

  const handleSave = () => {
    onSaveCategories(localCategories);
    onClose();
  };

  const totalHouseholdBudget = localCategories.reduce(
    (acc, c) => acc + (c.monthlyBudget || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-amber-50/50">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Tetos Orçamentários por Categoria
              </h3>
              <p className="text-xs text-slate-500">
                Defina metas de gastos mensais para alertar quando houver excessos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Total Summary Header */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 uppercase">
              Teto Doméstico Mensal Total
            </span>
            <span className="text-lg font-bold text-amber-700">
              {formatCurrency(totalHouseholdBudget, currency)}
            </span>
          </div>

          {/* Categories List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Categorias Existentes
            </h4>

            {localCategories
              .filter((c) => c.id !== 'receitas') // Exclude income category from expense budgets
              .map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors gap-3"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span
                      className="p-2 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: category.color }}
                    >
                      <CategoryIcon name={category.icon} className="w-4 h-4" />
                    </span>
                    <div className="truncate">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {category.name}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-medium">
                        {category.nature === 'fixa' ? 'Fixa' : 'Variável'}
                      </span>
                    </div>
                  </div>

                  {/* Budget Input */}
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-xs text-slate-400 font-medium">
                      Teto ({CURRENCY_OPTIONS[currency]?.symbol || 'R$'}):
                    </span>
                    <input
                      type="number"
                      step="50"
                      value={category.monthlyBudget || ''}
                      onChange={(e) => handleBudgetChange(category.id, e.target.value)}
                      placeholder="0,00"
                      className="w-28 px-3 py-1.5 text-xs sm:text-sm font-semibold text-right text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    />
                  </div>
                </div>
              ))}
          </div>

          {/* Add Custom Category Form */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Criar Nova Categoria Personalizada</span>
            </h4>

            <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Nome da categoria"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="number"
                placeholder="Teto mensal (R$)"
                value={newCatBudget}
                onChange={(e) => setNewCatBudget(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex gap-2">
                <select
                  value={newCatNature}
                  onChange={(e) => setNewCatNature(e.target.value as 'fixa' | 'variavel')}
                  className="px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-lg flex-1"
                >
                  <option value="variavel">Variável</option>
                  <option value="fixa">Fixa</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs shrink-0"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-200"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Alterações</span>
          </button>
        </div>

      </div>
    </div>
  );
};
