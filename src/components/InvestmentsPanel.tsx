import React, { useState, useEffect, useMemo } from 'react';
import { InvestmentAsset, EmergencyReserveGoal, InvestmentCategory, CurrencyCode } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, CURRENCY_OPTIONS, convertToCurrency } from '../utils/formatters';
import {
  ShieldAlert,
  TrendingUp,
  Landmark,
  Plus,
  Edit2,
  Trash2,
  Search,
  PieChart as PieIcon,
  Target,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  Building2,
  Sparkles,
  Calendar,
  Layers,
  X,
  CheckCircle2,
  Lock,
  Globe,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const LOCAL_STORAGE_INVESTMENTS_KEY = 'household_costs_investments_v1';
const LOCAL_STORAGE_RESERVE_GOAL_KEY = 'household_costs_reserve_goal_v1';

const INITIAL_RESERVE_GOAL: EmergencyReserveGoal = {
  targetAmount: 40000,
  monthlyExpenseReference: 5500,
};

const INITIAL_ASSETS: InvestmentAsset[] = [
  // Reserva de Emergência
  {
    id: 'inv-1',
    category: 'reserva',
    name: 'Tesouro Selic 2029 (Reserva Principal)',
    institution: 'Tesouro Direto',
    amountInvested: 15000,
    currentValue: 16250,
    yieldRate: '100% Selic',
    liquidity: 'D+1',
    fixedType: 'Tesouro',
    notes: 'Reserva imediata para emergências de alto impacto.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-2',
    category: 'reserva',
    name: 'CDB Liquidez Diária Itaú',
    institution: 'Itaú Unibanco',
    amountInvested: 10000,
    currentValue: 10680,
    yieldRate: '100% CDI',
    liquidity: 'Diária',
    fixedType: 'CDB',
    notes: 'Acesso rápido pelo app.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-3',
    category: 'reserva',
    name: 'Caixinha Reserva Nubank',
    institution: 'Nubank',
    amountInvested: 5000,
    currentValue: 5320,
    yieldRate: '100% CDI',
    liquidity: 'Diária',
    fixedType: 'CDB',
    notes: 'Resgate em finais de semana se necessário.',
    updatedAt: new Date().toISOString(),
  },

  // Renda Fixa
  {
    id: 'inv-4',
    category: 'renda_fixa',
    name: 'CDB Banco Master 120% CDI',
    institution: 'XP Investimentos',
    amountInvested: 12000,
    currentValue: 13450,
    yieldRate: '120% CDI',
    maturityDate: '2027-05-15',
    liquidity: 'No Vencimento',
    fixedType: 'CDB',
    notes: 'Protegido pelo FGC até R$ 250 mil.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-5',
    category: 'renda_fixa',
    name: 'Tesouro IPCA+ 2035',
    institution: 'Tesouro Direto',
    amountInvested: 15000,
    currentValue: 16800,
    yieldRate: 'IPCA + 6.25% a.a.',
    maturityDate: '2035-05-15',
    liquidity: 'D+1',
    fixedType: 'Tesouro',
    notes: 'Proteção contra inflação de longo prazo.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-6',
    category: 'renda_fixa',
    name: 'LCI Banco Inter 92% CDI (Isento)',
    institution: 'Banco Inter',
    amountInvested: 10000,
    currentValue: 10920,
    yieldRate: '92% CDI (Isento IR)',
    maturityDate: '2026-11-10',
    liquidity: 'No Vencimento',
    fixedType: 'LCI/LCA',
    notes: 'Isento de Imposto de Renda.',
    updatedAt: new Date().toISOString(),
  },

  // Renda Variável
  {
    id: 'inv-7',
    category: 'renda_variavel',
    name: 'Petrobras PN',
    ticker: 'PETR4',
    institution: 'Clear Corretora',
    variableType: 'Ação',
    quantity: 200,
    averagePrice: 32.5,
    currentPrice: 38.2,
    amountInvested: 6500,
    currentValue: 7640,
    dividendYieldAnnual: 14.2,
    notes: 'Foco em proventos / dividendos robustos.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-8',
    category: 'renda_variavel',
    name: 'Vale ON',
    ticker: 'VALE3',
    institution: 'XP Investimentos',
    variableType: 'Ação',
    quantity: 150,
    averagePrice: 68.0,
    currentPrice: 62.4,
    amountInvested: 10200,
    currentValue: 9360,
    dividendYieldAnnual: 7.8,
    notes: 'Exposição a minério de ferro global.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-9',
    category: 'renda_variavel',
    name: 'CSHG Logística FII',
    ticker: 'HGLG11',
    institution: 'XP Investimentos',
    variableType: 'FII',
    quantity: 80,
    averagePrice: 158.0,
    currentPrice: 164.5,
    amountInvested: 12640,
    currentValue: 13160,
    dividendYieldAnnual: 9.1,
    notes: 'Galpões logísticos de alto padrão.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-10',
    category: 'renda_variavel',
    name: 'Apple Inc. (AAPL - Nasdaq)',
    ticker: 'AAPL',
    institution: 'Interactive Brokers',
    variableType: 'Exterior',
    quantity: 15,
    averagePrice: 175.0,
    currentPrice: 220.0,
    amountInvested: 2625,
    currentValue: 3300,
    currency: 'USD',
    dividendYieldAnnual: 0.6,
    notes: 'Ação de tecnologia internacional em dólares (USD).',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'inv-11',
    category: 'renda_variavel',
    name: 'Bitcoin',
    ticker: 'BTC',
    institution: 'Binance Global',
    variableType: 'Cripto',
    quantity: 0.05,
    averagePrice: 42000,
    currentPrice: 65000,
    amountInvested: 2100,
    currentValue: 3250,
    currency: 'USD',
    dividendYieldAnnual: 0,
    notes: 'Reserva digital cotada em dólares (USD).',
    updatedAt: new Date().toISOString(),
  },
];

interface InvestmentsPanelProps {
  currency: CurrencyCode;
}

export const InvestmentsPanel: React.FC<InvestmentsPanelProps> = ({ currency }) => {
  const { t } = useLanguage();
  const { logActivity } = useAuth();

  // Load state from localStorage or fallback
  const [assets, setAssets] = useState<InvestmentAsset[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_INVESTMENTS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ASSETS;
    } catch {
      return INITIAL_ASSETS;
    }
  });

  const [reserveGoal, setReserveGoal] = useState<EmergencyReserveGoal>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_RESERVE_GOAL_KEY);
      return saved ? JSON.parse(saved) : INITIAL_RESERVE_GOAL;
    } catch {
      return INITIAL_RESERVE_GOAL;
    }
  });

  // UI States
  const [subTab, setSubTab] = useState<'all' | InvestmentCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<InvestmentAsset | null>(null);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_INVESTMENTS_KEY, JSON.stringify(assets));
    } catch (e) {
      console.error('Failed to save investments', e);
    }
  }, [assets]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_RESERVE_GOAL_KEY, JSON.stringify(reserveGoal));
    } catch (e) {
      console.error('Failed to save reserve goal', e);
    }
  }, [reserveGoal]);

  // Calculations (converted to active display currency)
  const stats = useMemo(() => {
    const reserveAssets = assets.filter((a) => a.category === 'reserva');
    const fixedAssets = assets.filter((a) => a.category === 'renda_fixa');
    const variableAssets = assets.filter((a) => a.category === 'renda_variavel');

    const totalReserveCurrent = reserveAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.currentValue, a.currency || 'BRL', currency),
      0
    );
    const totalReserveInvested = reserveAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.amountInvested, a.currency || 'BRL', currency),
      0
    );

    const totalFixedCurrent = fixedAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.currentValue, a.currency || 'BRL', currency),
      0
    );
    const totalFixedInvested = fixedAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.amountInvested, a.currency || 'BRL', currency),
      0
    );

    const totalVariableCurrent = variableAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.currentValue, a.currency || 'BRL', currency),
      0
    );
    const totalVariableInvested = variableAssets.reduce(
      (acc, a) => acc + convertToCurrency(a.amountInvested, a.currency || 'BRL', currency),
      0
    );

    const totalPatrimony = totalReserveCurrent + totalFixedCurrent + totalVariableCurrent;
    const totalInvested = totalReserveInvested + totalFixedInvested + totalVariableInvested;
    const totalProfit = totalPatrimony - totalInvested;
    const totalProfitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

    // Currency breakdown
    const currencyTotals: Partial<Record<CurrencyCode, number>> = {};
    assets.forEach((a) => {
      const c = a.currency || 'BRL';
      currencyTotals[c] = (currencyTotals[c] || 0) + a.currentValue;
    });

    // Reserve Goal progress
    const reserveProgressPercent =
      reserveGoal.targetAmount > 0 ? (totalReserveCurrent / reserveGoal.targetAmount) * 100 : 0;
    const reserveMonthsCoverage =
      reserveGoal.monthlyExpenseReference > 0
        ? totalReserveCurrent / reserveGoal.monthlyExpenseReference
        : 0;

    // Variable income metrics
    const variableProfit = totalVariableCurrent - totalVariableInvested;
    const variableProfitPercent =
      totalVariableInvested > 0 ? (variableProfit / totalVariableInvested) * 100 : 0;

    return {
      totalPatrimony,
      totalInvested,
      totalProfit,
      totalProfitPercent,

      totalReserveCurrent,
      totalReserveInvested,
      reserveProgressPercent,
      reserveMonthsCoverage,

      totalFixedCurrent,
      totalFixedInvested,
      fixedProfit: totalFixedCurrent - totalFixedInvested,

      totalVariableCurrent,
      totalVariableInvested,
      variableProfit,
      variableProfitPercent,

      currencyTotals,
    };
  }, [assets, reserveGoal, currency]);

  // Chart Data: Donut breakdown by category
  const categoryAllocationData = useMemo(() => {
    return [
      { name: 'Reserva de Emergência', value: stats.totalReserveCurrent, color: '#10B981' },
      { name: 'Renda Fixa', value: stats.totalFixedCurrent, color: '#3B82F6' },
      { name: 'Renda Variável', value: stats.totalVariableCurrent, color: '#8B5CF6' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  // Chart Data: Subcategory breakdown (CDB, Tesouro, Ação, FII, etc.)
  const subcategoryData = useMemo(() => {
    const map: Record<string, number> = {};
    assets.forEach((a) => {
      let key = 'Outros';
      if (a.category === 'reserva') key = 'Reserva Imediata';
      else if (a.category === 'renda_fixa') key = a.fixedType || 'Renda Fixa';
      else if (a.category === 'renda_variavel') key = a.variableType || 'Renda Variável';

      const valConverted = convertToCurrency(a.currentValue, a.currency || 'BRL', currency);
      map[key] = (map[key] || 0) + valConverted;
    });

    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [assets, currency]);

  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      if (subTab !== 'all' && a.category !== subTab) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          a.name.toLowerCase().includes(q) ||
          a.institution.toLowerCase().includes(q) ||
          (a.ticker && a.ticker.toLowerCase().includes(q)) ||
          (a.notes && a.notes.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [assets, subTab, searchQuery]);

  // Handlers
  const handleSaveAsset = (asset: InvestmentAsset) => {
    if (editingAsset) {
      setAssets((prev) => prev.map((item) => (item.id === asset.id ? asset : item)));
      logActivity(`Atualizou investimento: "${asset.name}"`, 'edit');
    } else {
      setAssets((prev) => [asset, ...prev]);
      logActivity(`Cadastrou novo investimento: "${asset.name}"`, 'create');
    }
    setIsAssetModalOpen(false);
    setEditingAsset(null);
  };

  const handleDeleteAsset = (id: string) => {
    const target = assets.find((a) => a.id === id);
    if (confirm(`Tem certeza que deseja remover o investimento "${target?.name}"?`)) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
      if (target) {
        logActivity(`Excluiu o investimento: "${target.name}"`, 'delete');
      }
    }
  };

  const handleSaveGoal = (newGoal: EmergencyReserveGoal) => {
    setReserveGoal(newGoal);
    setIsGoalModalOpen(false);
    logActivity('Atualizou a Meta e Referência da Reserva de Emergência', 'edit');
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Gestão da Carteira de Investimentos
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Acompanhe sua Reserva de Emergência, Títulos de Renda Fixa e Ativos de Renda Variável em um só lugar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setIsGoalModalOpen(true);
              logActivity('Abriu modal de configuração da Meta da Reserva', 'view');
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            <Target className="w-4 h-4 text-emerald-400" />
            <span>Configurar Meta da Reserva</span>
          </button>

          <button
            onClick={() => {
              setEditingAsset(null);
              setIsAssetModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Investimento</span>
          </button>
        </div>
      </div>

      {/* Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Patrimony */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Patrimônio Investido
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Landmark className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800">
            {formatCurrency(stats.totalPatrimony, currency)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">Lucro Total Acumulado:</span>
            <span
              className={`font-bold flex items-center space-x-0.5 ${
                stats.totalProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {stats.totalProfit >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              <span>
                {formatCurrency(stats.totalProfit, currency)} ({stats.totalProfitPercent.toFixed(1)}%)
              </span>
            </span>
          </div>
        </div>

        {/* Card 2: Emergency Reserve */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Reserva de Emergência
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800">
            {formatCurrency(stats.totalReserveCurrent, currency)}
          </div>

          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-slate-500">Meta ({formatCurrency(reserveGoal.targetAmount, currency)}):</span>
              <span className="text-emerald-700 font-bold">
                {stats.reserveProgressPercent.toFixed(0)}%
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, stats.reserveProgressPercent)}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500 font-medium pt-0.5">
              Cobre <strong>{stats.reserveMonthsCoverage.toFixed(1)} meses</strong> de custo fixo familiar.
            </div>
          </div>
        </div>

        {/* Card 3: Fixed Income */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Renda Fixa
            </span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800">
            {formatCurrency(stats.totalFixedCurrent, currency)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">Rendimento Bruto:</span>
            <span className="text-blue-600 font-bold">
              +{formatCurrency(stats.fixedProfit, currency)}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            CDBs, Tesouro Direto, LCI/LCA
          </div>
        </div>

        {/* Card 4: Variable Income */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Renda Variável
            </span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-800">
            {formatCurrency(stats.totalVariableCurrent, currency)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">Lucro / Prejuízo:</span>
            <span
              className={`font-bold flex items-center space-x-0.5 ${
                stats.variableProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {stats.variableProfit >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              <span>
                {formatCurrency(stats.variableProfit, currency)} ({stats.variableProfitPercent.toFixed(1)}%)
              </span>
            </span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Ações, FIIs, ETFs, Criptomoedas
          </div>
        </div>
      </div>

      {/* Multi-Currency Breakdown Bar */}
      {Object.keys(stats.currencyTotals).length > 1 && (
        <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 font-bold">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Alocação da Carteira por Moeda:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.entries(stats.currencyTotals) as [CurrencyCode, number][]).map(([c, total]) => (
              <span key={c} className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-xl font-medium">
                <strong className="text-emerald-400 mr-1">{c}:</strong> {formatCurrency(total, c)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Allocation Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Donut Allocation by Category */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <PieIcon className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Alocação da Carteira por Categoria
              </h3>
            </div>
          </div>

          {categoryAllocationData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium">
              Nenhum ativo cadastrado.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryAllocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryAllocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Valor Total']}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 2: Subcategory Distribution Bar Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Distribuição por Classe de Ativo
              </h3>
            </div>
          </div>

          {subcategoryData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium">
              Nenhum ativo cadastrado.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subcategoryData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748B' }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val, currency), 'Valor Total']}
                  />
                  <Bar dataKey="value" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <button
            onClick={() => setSubTab('all')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              subTab === 'all'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Todos os Ativos ({assets.length})
          </button>

          <button
            onClick={() => setSubTab('reserva')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 ${
              subTab === 'reserva'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Reserva de Emergência</span>
          </button>

          <button
            onClick={() => setSubTab('renda_fixa')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 ${
              subTab === 'renda_fixa'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Renda Fixa</span>
          </button>

          <button
            onClick={() => setSubTab('renda_variavel')}
            className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 ${
              subTab === 'renda_variavel'
                ? 'bg-purple-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Renda Variável</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, ticker ou banco..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Lista de Investimentos ({filteredAssets.length})</span>
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Total filtrado:{' '}
            <strong className="text-emerald-700">
              {formatCurrency(
                filteredAssets.reduce((acc, a) => acc + a.currentValue, 0),
                currency
              )}
            </strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Ativo / Título</th>
                <th className="py-3 px-4">Instituição</th>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-right">Valor Aplicado</th>
                <th className="py-3 px-4 text-right">Valor Atual</th>
                <th className="py-3 px-4 text-right">Rentabilidade / Lucro</th>
                <th className="py-3 px-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    Nenhum investimento encontrado para os filtros atuais.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const assetCurr = asset.currency || currency;
                  const profit = asset.currentValue - asset.amountInvested;
                  const profitPct =
                    asset.amountInvested > 0 ? (profit / asset.amountInvested) * 100 : 0;

                  const isForeignCurrency = assetCurr !== currency;
                  const currentValueInAppCurr = convertToCurrency(
                    asset.currentValue,
                    assetCurr,
                    currency
                  );

                  return (
                    <tr key={asset.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <div className="flex items-center space-x-2">
                          <div>
                            <div className="font-bold text-slate-900 flex items-center space-x-1.5 flex-wrap gap-1">
                              <span>{asset.name}</span>
                              {asset.ticker && (
                                <span className="px-1.5 py-0.5 bg-slate-800 text-white rounded text-[10px] font-mono">
                                  {asset.ticker}
                                </span>
                              )}
                              {assetCurr && (
                                <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded font-bold text-[10px]">
                                  {assetCurr}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-normal mt-0.5">
                              {asset.category === 'reserva' && `Rendimento: ${asset.yieldRate || 'CDI'} | Liquidez: ${asset.liquidity || 'Diária'}`}
                              {asset.category === 'renda_fixa' && `Taxa: ${asset.yieldRate} | Vencimento: ${asset.maturityDate || 'N/A'}`}
                              {asset.category === 'renda_variavel' && `Qtd: ${asset.quantity} | PM: ${formatCurrency(asset.averagePrice || 0, assetCurr)} | Preço Atual: ${formatCurrency(asset.currentPrice || 0, assetCurr)}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        <div className="flex items-center space-x-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{asset.institution}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {asset.category === 'reserva' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-bold text-[10px]">
                            <ShieldAlert className="w-3 h-3 text-emerald-600" />
                            <span>Reserva de Emergência</span>
                          </span>
                        )}
                        {asset.category === 'renda_fixa' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full font-bold text-[10px]">
                            <Lock className="w-3 h-3 text-blue-600" />
                            <span>Renda Fixa ({asset.fixedType || 'Geral'})</span>
                          </span>
                        )}
                        {asset.category === 'renda_variavel' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full font-bold text-[10px]">
                            <TrendingUp className="w-3 h-3 text-purple-600" />
                            <span>Renda Variável ({asset.variableType || 'Ação'})</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-medium text-slate-600">
                        {formatCurrency(asset.amountInvested, assetCurr)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="font-bold text-slate-900">
                          {formatCurrency(asset.currentValue, assetCurr)}
                        </div>
                        {isForeignCurrency && (
                          <div className="text-[10px] text-slate-500">
                            ≈ {formatCurrency(currentValueInAppCurr, currency)}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`font-bold inline-flex items-center space-x-0.5 ${
                            profit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {profit >= 0 ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {formatCurrency(profit, assetCurr)} ({profitPct.toFixed(1)}%)
                          </span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => {
                              setEditingAsset(asset);
                              setIsAssetModalOpen(true);
                            }}
                            title="Editar Ativo"
                            className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteAsset(asset.id)}
                            title="Excluir Ativo"
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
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
      </div>

      {/* Asset Modal (Add/Edit) */}
      {isAssetModalOpen && (
        <AssetModal
          asset={editingAsset}
          onClose={() => {
            setIsAssetModalOpen(false);
            setEditingAsset(null);
          }}
          onSave={handleSaveAsset}
          currency={currency}
        />
      )}

      {/* Emergency Reserve Goal Modal */}
      {isGoalModalOpen && (
        <EmergencyGoalModal
          goal={reserveGoal}
          onClose={() => setIsGoalModalOpen(false)}
          onSave={handleSaveGoal}
          currency={currency}
        />
      )}
    </div>
  );
};

// Modal Component for Adding / Editing Investments
interface AssetModalProps {
  asset: InvestmentAsset | null;
  onClose: () => void;
  onSave: (asset: InvestmentAsset) => void;
  currency: CurrencyCode;
}

const AssetModal: React.FC<AssetModalProps> = ({ asset, onClose, onSave, currency }) => {
  const [category, setCategory] = useState<InvestmentCategory>(asset?.category || 'reserva');
  const [name, setName] = useState(asset?.name || '');
  const [institution, setInstitution] = useState(asset?.institution || '');
  const [assetCurrency, setAssetCurrency] = useState<CurrencyCode>(
    asset?.currency || currency || 'BRL'
  );
  const [amountInvested, setAmountInvested] = useState<number>(asset?.amountInvested || 0);
  const [currentValue, setCurrentValue] = useState<number>(asset?.currentValue || 0);

  // Fixed
  const [yieldRate, setYieldRate] = useState(asset?.yieldRate || '100% CDI');
  const [maturityDate, setMaturityDate] = useState(asset?.maturityDate || '');
  const [liquidity, setLiquidity] = useState(asset?.liquidity || 'Diária');
  const [fixedType, setFixedType] = useState(asset?.fixedType || 'CDB');

  // Variable
  const [ticker, setTicker] = useState(asset?.ticker || '');
  const [variableType, setVariableType] = useState(asset?.variableType || 'Ação');
  const [quantity, setQuantity] = useState<number>(asset?.quantity || 1);
  const [averagePrice, setAveragePrice] = useState<number>(asset?.averagePrice || 0);
  const [currentPrice, setCurrentPrice] = useState<number>(asset?.currentPrice || 0);
  const [dividendYieldAnnual, setDividendYieldAnnual] = useState<number>(
    asset?.dividendYieldAnnual || 0
  );

  const [notes, setNotes] = useState(asset?.notes || '');

  // Auto calculate variable income totals
  useEffect(() => {
    if (category === 'renda_variavel') {
      if (quantity > 0 && averagePrice > 0) {
        setAmountInvested(quantity * averagePrice);
      }
      if (quantity > 0 && currentPrice > 0) {
        setCurrentValue(quantity * currentPrice);
      }
    }
  }, [category, quantity, averagePrice, currentPrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !institution.trim()) {
      alert('Preencha o Nome do Ativo e a Instituição.');
      return;
    }

    const newAsset: InvestmentAsset = {
      id: asset?.id || `inv-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      category,
      name: name.trim(),
      institution: institution.trim(),
      currency: assetCurrency,
      amountInvested: Number(amountInvested) || 0,
      currentValue: Number(currentValue) || 0,

      yieldRate: category !== 'renda_variavel' ? yieldRate : undefined,
      maturityDate: category === 'renda_fixa' ? maturityDate : undefined,
      liquidity: category !== 'renda_variavel' ? liquidity : undefined,
      fixedType: category === 'renda_fixa' ? fixedType : undefined,

      ticker: category === 'renda_variavel' ? ticker.toUpperCase().trim() : undefined,
      variableType: category === 'renda_variavel' ? variableType : undefined,
      quantity: category === 'renda_variavel' ? Number(quantity) : undefined,
      averagePrice: category === 'renda_variavel' ? Number(averagePrice) : undefined,
      currentPrice: category === 'renda_variavel' ? Number(currentPrice) : undefined,
      dividendYieldAnnual: category === 'renda_variavel' ? Number(dividendYieldAnnual) : undefined,

      notes: notes.trim(),
      updatedAt: new Date().toISOString(),
    };

    onSave(newAsset);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col my-8">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold tracking-tight">
              {asset ? 'Editar Investimento' : 'Novo Investimento'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Category Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Categoria de Investimento</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCategory('reserva')}
                className={`py-2 px-2.5 rounded-xl border font-bold transition-all text-center cursor-pointer flex flex-col items-center space-y-1 ${
                  category === 'reserva'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-emerald-600" />
                <span className="text-[11px]">Reserva Emergência</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('renda_fixa')}
                className={`py-2 px-2.5 rounded-xl border font-bold transition-all text-center cursor-pointer flex flex-col items-center space-y-1 ${
                  category === 'renda_fixa'
                    ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Lock className="w-4 h-4 text-blue-600" />
                <span className="text-[11px]">Renda Fixa</span>
              </button>

              <button
                type="button"
                onClick={() => setCategory('renda_variavel')}
                className={`py-2 px-2.5 rounded-xl border font-bold transition-all text-center cursor-pointer flex flex-col items-center space-y-1 ${
                  category === 'renda_variavel'
                    ? 'bg-purple-50 border-purple-500 text-purple-800 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <span className="text-[11px]">Renda Variável</span>
              </button>
            </div>
          </div>

          {/* Currency Selection for the Asset */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <label className="block font-bold text-slate-800 mb-1.5 flex items-center space-x-1.5">
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>Moeda Corrente do Investimento</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {(Object.keys(CURRENCY_OPTIONS) as CurrencyCode[]).map((code) => {
                const opt = CURRENCY_OPTIONS[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setAssetCurrency(code)}
                    className={`py-1.5 px-2 rounded-lg border font-bold text-center transition-all cursor-pointer ${
                      assetCurrency === code
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs">{opt.symbol} {code}</div>
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] text-slate-500 mt-1.5">
              Permite registrar ativos internacionais ou em moedas estrangeiras (ex: Dólar $, Euro €).
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nome do Ativo / Título *</label>
              <input
                type="text"
                required
                placeholder="ex: Tesouro Selic 2029, PETR4, Apple Inc."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Instituição / Banco *</label>
              <input
                type="text"
                required
                placeholder="ex: Nubank, XP, Interactive Brokers"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Conditional Fields: Renda Variável */}
          {category === 'renda_variavel' && (
            <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200 space-y-3">
              <div className="font-bold text-purple-900 text-xs flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Ativo de Renda Variável</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ticker / Código</label>
                  <input
                    type="text"
                    placeholder="PETR4, AAPL, BTC"
                    value={ticker}
                    onChange={(e) => setTicker(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono uppercase text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tipo de Ativo</label>
                  <select
                    value={variableType}
                    onChange={(e) => setVariableType(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  >
                    <option value="Ação">Ação</option>
                    <option value="FII">FII (Fundo Imobiliário)</option>
                    <option value="ETF">ETF</option>
                    <option value="Cripto">Criptomoeda</option>
                    <option value="Exterior">Exterior / Stocks</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Qtd de Cotas</label>
                  <input
                    type="number"
                    step="any"
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preço Médio ({assetCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    value={averagePrice}
                    onChange={(e) => setAveragePrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preço Atual ({assetCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">DY Anual (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="8.5"
                    value={dividendYieldAnnual}
                    onChange={(e) => setDividendYieldAnnual(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Conditional Fields: Renda Fixa / Reserva */}
          {category !== 'renda_variavel' && (
            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Taxa / Rendimento</label>
                  <input
                    type="text"
                    placeholder="ex: 100% CDI, IPCA + 6%"
                    value={yieldRate}
                    onChange={(e) => setYieldRate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Liquidez</label>
                  <select
                    value={liquidity}
                    onChange={(e) => setLiquidity(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                  >
                    <option value="Diária">Diária (D+0)</option>
                    <option value="D+1">D+1</option>
                    <option value="No Vencimento">No Vencimento</option>
                    <option value="D+30">D+30</option>
                  </select>
                </div>

                {category === 'renda_fixa' && (
                  <>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tipo de Título</label>
                      <select
                        value={fixedType}
                        onChange={(e) => setFixedType(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                      >
                        <option value="CDB">CDB</option>
                        <option value="Tesouro">Tesouro Direto</option>
                        <option value="LCI/LCA">LCI / LCA</option>
                        <option value="Debênture">Debênture</option>
                        <option value="Outros">Outros</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Data Vencimento</label>
                      <input
                        type="date"
                        value={maturityDate}
                        onChange={(e) => setMaturityDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Financial Values (Amount Invested & Current Value) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Valor Aplicado Original ({assetCurrency})
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={amountInvested}
                onChange={(e) => setAmountInvested(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Valor Atualizado Hoje ({assetCurrency})
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={currentValue}
                onChange={(e) => setCurrentValue(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-extrabold text-emerald-700 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Observações / Estratégia</label>
            <textarea
              rows={2}
              placeholder="Anotações adicionais, objetivo do investimento..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold cursor-pointer shadow-2xs"
            >
              Salvar Investimento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Modal Component for Emergency Reserve Goal Configuration
interface EmergencyGoalModalProps {
  goal: EmergencyReserveGoal;
  onClose: () => void;
  onSave: (goal: EmergencyReserveGoal) => void;
  currency: CurrencyCode;
}

const EmergencyGoalModal: React.FC<EmergencyGoalModalProps> = ({ goal, onClose, onSave, currency }) => {
  const [targetAmount, setTargetAmount] = useState<number>(goal.targetAmount);
  const [monthlyExpenseReference, setMonthlyExpenseReference] = useState<number>(
    goal.monthlyExpenseReference
  );

  const calculatedMonths =
    monthlyExpenseReference > 0 ? (targetAmount / monthlyExpenseReference).toFixed(1) : '0';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      targetAmount: Number(targetAmount) || 0,
      monthlyExpenseReference: Number(monthlyExpenseReference) || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold tracking-tight">Meta da Reserva de Emergência</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Meta Desejada de Reserva ({currency})
            </label>
            <input
              type="number"
              step="100"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-sm font-extrabold text-emerald-700 focus:ring-2 focus:ring-emerald-500"
            />
            <span className="text-[11px] text-slate-500">
              Valor recomendado: de 3 a 12 meses do custo mensal da família.
            </span>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Custo Fixo Mensal Familiar ({currency})
            </label>
            <input
              type="number"
              step="100"
              required
              value={monthlyExpenseReference}
              onChange={(e) => setMonthlyExpenseReference(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500"
            />
            <span className="text-[11px] text-slate-500">
              Média do total de despesas essenciais mensais do lar.
            </span>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-medium space-y-1">
            <div className="font-bold flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Simulação de Cobertura:</span>
            </div>
            <div>
              Com uma meta de <strong>{formatCurrency(targetAmount, currency)}</strong> e custo fixo mensal de{' '}
              <strong>{formatCurrency(monthlyExpenseReference, currency)}</strong>, sua meta garantirá{' '}
              <strong className="text-emerald-700 text-sm">{calculatedMonths} meses</strong> de segurança financeira ininterrupta.
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold cursor-pointer shadow-2xs"
            >
              Salvar Meta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
