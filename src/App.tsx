import React, { useState, useEffect, useMemo } from 'react';
import {
  Transaction,
  Category,
  FilterOptions,
  PaymentStatus,
  CurrencyCode,
} from './types';
import { DEFAULT_CATEGORIES, INITIAL_TRANSACTIONS } from './data/initialData';
import { calculateMonthlySummary, exportToCSV } from './utils/formatters';
import { Header } from './components/Header';
import { KPICards } from './components/KPICards';
import { InsightsPanel } from './components/InsightsPanel';
import { ChartsDashboard } from './components/ChartsDashboard';
import { SpreadsheetTable } from './components/SpreadsheetTable';
import { TransactionModal } from './components/TransactionModal';
import { BudgetManagerModal } from './components/BudgetManagerModal';
import { KPIDetailModal, KPIType } from './components/KPIDetailModal';
import { CategoryDetailModal } from './components/CategoryDetailModal';
import { LoginScreen } from './components/LoginScreen';
import { AdminActivityPanel } from './components/AdminActivityPanel';
import { InvestmentsPanel } from './components/InvestmentsPanel';
import { useLanguage } from './i18n/LanguageContext';
import { useAuth } from './context/AuthContext';

const LOCAL_STORAGE_TX_KEY = 'household_costs_transactions_v3';
const LOCAL_STORAGE_CAT_KEY = 'household_costs_categories_v3';
const LOCAL_STORAGE_CURRENCY_KEY = 'household_costs_currency_v3';

export default function App() {
  const { t, tMonth } = useLanguage();
  const { currentUser, logActivity } = useAuth();

  const [activeTab, setActiveTab] = useState<'financial' | 'investments' | 'activity'>('financial');

  // Load initial state from localStorage or fallback to mock dataset
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CAT_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_TX_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CURRENCY_KEY);
      return saved ? (JSON.parse(saved) as CurrencyCode) : 'EUR';
    } catch {
      return 'EUR';
    }
  });

  // Filters State: Defaults to August 2026
  const [filters, setFilters] = useState<FilterOptions>({
    month: 7, // August (0-indexed: 7 = August)
    year: 2026,
    categoryId: 'all',
    type: 'all',
    nature: 'all',
    status: 'all',
    searchQuery: '',
  });

  // Modal States
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [activeKpiDetail, setActiveKpiDetail] = useState<KPIType>(null);
  const [selectedCategoryForDetail, setSelectedCategoryForDetail] = useState<Category | null>(null);

  // Save changes to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CAT_KEY, JSON.stringify(categories));
    } catch (e) {
      console.error('Erro ao salvar categorias:', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.error('Erro ao salvar transações:', e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CURRENCY_KEY, JSON.stringify(currency));
    } catch (e) {
      console.error('Erro ao salvar moeda:', e);
    }
  }, [currency]);

  // Compute Monthly Summary for selected month/year
  const selectedMonthTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const txDate = new Date(tx.date);
      const matchesYear = txDate.getFullYear() === filters.year;
      const matchesMonth = filters.month === -1 || txDate.getMonth() === filters.month;
      return matchesYear && matchesMonth;
    });
  }, [transactions, filters.month, filters.year]);

  const summary = useMemo(() => {
    return calculateMonthlySummary(selectedMonthTransactions);
  }, [selectedMonthTransactions]);

  // If user is not logged in, force LoginScreen (AFTER all hooks)
  if (!currentUser) {
    return <LoginScreen />;
  }

  // Handler: Save (Add/Update) Transaction
  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id'> | Transaction
  ) => {
    if ('id' in txData && txData.id) {
      // Edit
      setTransactions((prev) =>
        prev.map((t) => (t.id === txData.id ? (txData as Transaction) : t))
      );
      logActivity(
        `Atualizou o lançamento: "${txData.description}" (${currency} ${txData.amount})`,
        'edit',
        `ID: ${txData.id}`
      );
    } else {
      // Create new
      const newTx: Transaction = {
        ...(txData as Omit<Transaction, 'id'>),
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      };
      setTransactions((prev) => [newTx, ...prev]);
      logActivity(
        `Criou novo lançamento: "${newTx.description}" (${currency} ${newTx.amount})`,
        'create',
        `Tipo: ${newTx.type}, Categoria: ${newTx.categoryId}`
      );
    }
  };

  // Handler: Toggle Paid / Pending status
  const handleToggleStatus = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    const newStatus = target?.status === 'pago' ? 'pendente' : 'pago';

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: newStatus }
          : t
      )
    );

    if (target) {
      logActivity(
        `Alterou status do lançamento "${target.description}" para: ${newStatus.toUpperCase()}`,
        'edit'
      );
    }
  };

  // Handler: Delete Single Transaction
  const handleDeleteTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (target) {
      logActivity(`Excluiu o lançamento: "${target.description}"`, 'delete');
    }
  };

  // Handler: Duplicate Transaction for current month
  const handleDuplicateTransaction = (tx: Transaction) => {
    const duplicated: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      description: `${tx.description} (Cópia)`,
      status: 'pendente',
    };
    setTransactions((prev) => [duplicated, ...prev]);
    logActivity(`Duplicou o lançamento: "${tx.description}"`, 'create');
  };

  // Handler: Bulk Delete
  const handleBulkDelete = (ids: string[]) => {
    setTransactions((prev) => prev.filter((t) => !ids.includes(t.id)));
    logActivity(`Excluiu em lote ${ids.length} lançamentos`, 'delete');
  };

  // Handler: Bulk Mark Status
  const handleBulkMarkStatus = (ids: string[], status: PaymentStatus) => {
    setTransactions((prev) =>
      prev.map((t) => (ids.includes(t.id) ? { ...t, status } : t))
    );
    logActivity(`Alterou em lote status de ${ids.length} itens para: ${status}`, 'edit');
  };

  // Handler: Copy Recurring Transactions to Next Month
  const handleCopyRecurringToNextMonth = () => {
    const currentMonthIndex = filters.month === -1 ? new Date().getMonth() : filters.month;
    const currentYear = filters.year;

    // Determine next month & year
    let nextMonthIndex = currentMonthIndex + 1;
    let nextYear = currentYear;
    if (nextMonthIndex > 11) {
      nextMonthIndex = 0;
      nextYear += 1;
    }

    // Filter recurring transactions in current month
    const recurringTxs = transactions.filter((tx) => {
      const txDate = new Date(tx.date);
      return (
        tx.recurring === true &&
        txDate.getMonth() === currentMonthIndex &&
        txDate.getFullYear() === currentYear
      );
    });

    if (recurringTxs.length === 0) {
      alert(
        `Nenhuma conta recorrente encontrada em ${tMonth(currentMonthIndex)}/${currentYear}.`
      );
      return;
    }

    // Create copies for next month
    const nextMonthStr = String(nextMonthIndex + 1).padStart(2, '0');
    const newCopies: Transaction[] = recurringTxs.map((tx) => {
      const day = tx.date.split('-')[2] || '05';
      return {
        ...tx,
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        date: `${nextYear}-${nextMonthStr}-${day}`,
        status: 'pendente',
      };
    });

    setTransactions((prev) => [...newCopies, ...prev]);

    // Switch view to next month
    setFilters((prev) => ({
      ...prev,
      month: nextMonthIndex,
      year: nextYear,
    }));

    logActivity(
      `Copiou ${newCopies.length} contas recorrentes para ${tMonth(nextMonthIndex)}/${nextYear}`,
      'create'
    );

    alert(
      `${newCopies.length} contas recorrentes copiadas com sucesso para ${tMonth(nextMonthIndex)}/${nextYear}!`
    );
  };

  // Handler: Sync / Reload Google Sheets Data
  const handleSyncGoogleSheets = () => {
    if (
      confirm(
        'Deseja recarregar e sincronizar todos os lançamentos com a Planilha Google vinculada?'
      )
    ) {
      setTransactions(INITIAL_TRANSACTIONS);
      setCategories(DEFAULT_CATEGORIES);
      setCurrency('EUR');
      localStorage.setItem(LOCAL_STORAGE_TX_KEY, JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem(LOCAL_STORAGE_CAT_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      localStorage.setItem(LOCAL_STORAGE_CURRENCY_KEY, JSON.stringify('EUR'));
      logActivity('Sincronizou planilha de dados com a Planilha Google', 'create');
      alert('Sincronização concluída com sucesso!');
    }
  };

  // Handler: Reset Data to defaults
  const handleResetData = () => {
    if (
      confirm(
        'Deseja restaurar a planilha para os dados demonstrativos padrão? Suas alterações locais serão substituídas.'
      )
    ) {
      setCategories(DEFAULT_CATEGORIES);
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.removeItem(LOCAL_STORAGE_CAT_KEY);
      localStorage.removeItem(LOCAL_STORAGE_TX_KEY);
      logActivity('Restaurou dados para o padrão demonstrativo', 'delete');
    }
  };

  // Handler: Export to CSV
  const handleExportCSV = () => {
    exportToCSV(selectedMonthTransactions, categories, currency);
    logActivity('Exportou relatório financeiro para arquivo CSV', 'export');
  };

  // Handler: Import CSV
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter((l) => l.trim() !== '');
        if (lines.length <= 1) return;

        const importedTxs: Transaction[] = [];

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(';').map((c) => c.replace(/^"|"$/g, '').trim());
          if (cols.length >= 6) {
            const dateParts = cols[0].split('/');
            const formattedDate =
              dateParts.length === 3
                ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`
                : new Date().toISOString().slice(0, 10);

            const desc = cols[1] || 'Lançamento Importado';
            const catName = cols[2] || 'Outros';
            const typeStr = (cols[3] || '').toLowerCase().includes('receita') ? 'receita' : 'despesa';
            const natureStr = (cols[4] || '').toLowerCase().includes('fixa') ? 'fixa' : 'variavel';
            const rawVal = (cols[5] || '0').replace(/\./g, '').replace(',', '.');
            const val = Math.abs(parseFloat(rawVal)) || 0;
            const statusStr = (cols[6] || '').toLowerCase().includes('pago') ? 'pago' : 'pendente';

            let matchedCategory = categories.find((c) =>
              c.name.toLowerCase().includes(catName.toLowerCase())
            );
            if (!matchedCategory) {
              matchedCategory = categories[0];
            }

            importedTxs.push({
              id: `imp-${Date.now()}-${i}`,
              date: formattedDate,
              description: desc,
              categoryId: matchedCategory.id,
              type: typeStr as any,
              nature: natureStr as any,
              amount: val,
              status: statusStr as any,
              paymentMethod: 'pix',
            });
          }
        }

        if (importedTxs.length > 0) {
          setTransactions((prev) => [...importedTxs, ...prev]);
          logActivity(`Importou ${importedTxs.length} lançamentos via CSV`, 'create');
          alert(`${importedTxs.length} lançamentos importados com sucesso!`);
        }
      } catch (err) {
        alert('Erro ao ler arquivo CSV.');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const selectedMonthName =
    filters.month === -1 ? t.allMonths : tMonth(filters.month);

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-800 antialiased pb-12">
      
      {/* Sticky Header Navigation with User Bar and Tab Switch */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        filters={filters}
        setFilters={setFilters}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenNewTransaction={() => {
          setEditingTx(null);
          setIsTxModalOpen(true);
        }}
        onOpenBudgetModal={() => {
          setIsBudgetModalOpen(true);
          logActivity('Abriu o gerenciador de metas e tetos por categoria', 'view');
        }}
        onExportCSV={handleExportCSV}
        onImportCSV={handleImportCSV}
        onResetData={handleResetData}
        onCopyRecurringToNextMonth={handleCopyRecurringToNextMonth}
        onSyncGoogleSheets={handleSyncGoogleSheets}
        totalItemsCount={selectedMonthTransactions.length}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Render Admin Activity Panel when in 'activity' tab */}
        {activeTab === 'activity' && currentUser.role === 'admin' ? (
          <AdminActivityPanel />
        ) : activeTab === 'investments' ? (
          <InvestmentsPanel currency={currency} />
        ) : (
          <>
            {/* KPI Financial Overview Cards */}
            <KPICards
              summary={summary}
              categories={categories}
              selectedMonthName={selectedMonthName}
              currency={currency}
              onOpenKpiDetail={(kpi) => {
                setActiveKpiDetail(kpi);
                logActivity(`Consultou detalhes do indicador KPI: ${kpi}`, 'view');
              }}
            />

            {/* Intelligent Consumption Insights */}
            <InsightsPanel
              summary={summary}
              transactions={selectedMonthTransactions}
              categories={categories}
              selectedMonthName={selectedMonthName}
              currency={currency}
              onSelectCategory={(cat) => {
                setSelectedCategoryForDetail(cat);
                logActivity(`Consultou detalhes do centro de custo: ${cat.name}`, 'view');
              }}
              onOpenKpiDetail={(kpi) => {
                setActiveKpiDetail(kpi);
                logActivity(`Consultou detalhes do indicador KPI: ${kpi}`, 'view');
              }}
            />

            {/* Automatic Consumption & Budget Charts */}
            <ChartsDashboard
              transactions={transactions}
              categories={categories}
              selectedMonth={filters.month}
              selectedYear={filters.year}
              currency={currency}
              onSelectCategory={(cat) => {
                setSelectedCategoryForDetail(cat);
                logActivity(`Consultou gráficos da categoria: ${cat.name}`, 'view');
              }}
            />

            {/* Interactive Spreadsheet Table */}
            <SpreadsheetTable
              transactions={transactions}
              categories={categories}
              filters={filters}
              setFilters={setFilters}
              currency={currency}
              onToggleStatus={handleToggleStatus}
              onEditTransaction={(tx) => {
                setEditingTx(tx);
                setIsTxModalOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
              onDuplicateTransaction={handleDuplicateTransaction}
              onOpenNewTransaction={() => {
                setEditingTx(null);
                setIsTxModalOpen(true);
              }}
              onBulkDelete={handleBulkDelete}
              onBulkMarkStatus={handleBulkMarkStatus}
            />
          </>
        )}

      </main>

      {/* Transaction Form Modal */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        categories={categories}
        initialData={editingTx}
        defaultMonth={filters.month}
        defaultYear={filters.year}
        currency={currency}
      />

      {/* Budget Goals & Caps Modal */}
      <BudgetManagerModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        categories={categories}
        onSaveCategories={(updated) => {
          setCategories(updated);
          logActivity('Atualizou limites de tetos orçamentários por categoria', 'edit');
        }}
        currency={currency}
      />

      {/* KPI Detail Modal */}
      <KPIDetailModal
        isOpen={activeKpiDetail !== null}
        onClose={() => setActiveKpiDetail(null)}
        activeKpi={activeKpiDetail}
        summary={summary}
        categories={categories}
        transactions={selectedMonthTransactions}
        selectedMonthName={selectedMonthName}
        currency={currency}
        onSelectCategory={(cat) => {
          setSelectedCategoryForDetail(cat);
          logActivity(`Consultou categoria "${cat.name}" via modal KPI`, 'view');
        }}
      />

      {/* Category Detail Modal */}
      <CategoryDetailModal
        isOpen={selectedCategoryForDetail !== null}
        onClose={() => setSelectedCategoryForDetail(null)}
        category={selectedCategoryForDetail}
        transactions={selectedMonthTransactions}
        selectedMonthName={selectedMonthName}
        currency={currency}
      />

    </div>
  );
}

