import React, { useRef, useState } from 'react';
import {
  Plus,
  Target,
  Download,
  Upload,
  RefreshCw,
  Calendar,
  FileSpreadsheet,
  Copy,
  LogOut,
  ShieldCheck,
  UserCheck,
  Activity,
  LayoutDashboard,
  TrendingUp,
  Settings,
} from 'lucide-react';
import { FilterOptions, CurrencyCode } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageCode } from '../i18n/translations';
import { useAuth } from '../context/AuthContext';
import { SettingsModal } from './SettingsModal';

interface HeaderProps {
  activeTab: 'financial' | 'investments' | 'activity';
  setActiveTab: (tab: 'financial' | 'investments' | 'activity') => void;
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onOpenNewTransaction: () => void;
  onOpenBudgetModal: () => void;
  onExportCSV: () => void;
  onImportCSV: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onResetData: () => void;
  onCopyRecurringToNextMonth: () => void;
  onSyncGoogleSheets?: () => void;
  totalItemsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  filters,
  setFilters,
  currency,
  onCurrencyChange,
  onOpenNewTransaction,
  onOpenBudgetModal,
  onExportCSV,
  onImportCSV,
  onResetData,
  onCopyRecurringToNextMonth,
  onSyncGoogleSheets,
  totalItemsCount,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { language, setLanguage, t, tMonth, availableLanguages } = useLanguage();
  const { currentUser, logout, logActivity } = useAuth();

  const availableYears = [2025, 2026, 2027];

  const handleTabChange = (newTab: 'financial' | 'investments' | 'activity') => {
    setActiveTab(newTab);
    const label =
      newTab === 'financial'
        ? t.tabFinancial
        : newTab === 'investments'
        ? t.tabInvestments
        : t.tabActivity;
    logActivity(`Navegou para a aba: ${label}`, 'view');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      {/* User Top Info Bar */}
      <div className="bg-slate-900 text-slate-200 px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Top Left: User Profile & Role */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1.5">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-bold text-[10px] shrink-0">
                {currentUser?.name.charAt(0)}
              </div>
              <span className="font-semibold text-slate-100 max-w-[110px] sm:max-w-none truncate">{currentUser?.name}</span>
              <span className="text-slate-400 hidden md:inline text-[11px]">({currentUser?.email})</span>
            </div>

            {currentUser?.role === 'admin' ? (
              <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span className="hidden sm:inline">{t.roleAdmin}</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                <UserCheck className="w-3 h-3 text-blue-400" />
                <span className="hidden sm:inline">{t.roleUser}</span>
              </span>
            )}

            {/* Account Settings Gear Button */}
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                logActivity('Abriu modal de configurações da conta', 'view');
              }}
              title="Configurações da Conta / Alterar Senha"
              className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-400 rounded-lg transition-all cursor-pointer border border-slate-700/80 ml-1"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Top Right: Tab Navigation, Language Selector & Logout */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <button
              onClick={() => handleTabChange('financial')}
              className={`inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'financial'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t.tabFinancial}</span>
            </button>

            <button
              onClick={() => handleTabChange('investments')}
              className={`inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'investments'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.tabInvestments}</span>
            </button>

            {currentUser?.role === 'admin' && (
              <button
                onClick={() => handleTabChange('activity')}
                className={`inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'activity'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.tabActivity}</span>
              </button>
            )}

            {/* Compact Flag + Language Code Dropdown (Top Right) */}
            <div className="flex items-center bg-slate-800 border border-slate-700/80 rounded-lg px-1.5 py-0.5 text-xs font-bold text-slate-200 hover:border-emerald-500/50 transition-colors">
              <select
                value={language}
                onChange={(e) => {
                  const newLang = e.target.value as LanguageCode;
                  setLanguage(newLang);
                  logActivity(`Alterou idioma para: ${newLang}`, 'filter');
                }}
                className="bg-transparent border-0 text-xs font-bold text-slate-200 focus:outline-none cursor-pointer py-0.5"
                title={t.languageLabel}
              >
                {availableLanguages.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-white font-medium">
                    {l.flag} {l.shortCode}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={logout}
              title={t.logout}
              className="inline-flex items-center space-x-1 px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">{t.logout}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Render Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          currency={currency}
          setCurrency={onCurrencyChange}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Month / Year Filter Dropdowns & Main Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Period Dropdowns */}
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <Calendar className="w-4 h-4 text-slate-500 ml-2 hidden sm:inline-block" />
              
              {/* Month Select */}
              <select
                value={filters.month}
                onChange={(e) => {
                  const newM = parseInt(e.target.value);
                  setFilters((prev) => ({ ...prev, month: newM }));
                  logActivity(
                    `Consultou lançamentos do mês: ${newM === -1 ? 'Todos' : tMonth(newM)}`,
                    'filter'
                  );
                }}
                className="bg-white border-0 rounded-md text-xs sm:text-sm font-medium text-slate-700 py-1.5 px-2.5 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
              >
                <option value={-1}>{t.allMonths}</option>
                {Array.from({ length: 12 }).map((_, idx) => (
                  <option key={idx} value={idx}>
                    {tMonth(idx)}
                  </option>
                ))}
              </select>

              {/* Year Select */}
              <select
                value={filters.year}
                onChange={(e) => {
                  const newY = parseInt(e.target.value);
                  setFilters((prev) => ({ ...prev, year: newY }));
                  logActivity(`Consultou ano: ${newY}`, 'filter');
                }}
                className="bg-white border-0 rounded-md text-xs sm:text-sm font-medium text-slate-700 py-1.5 px-2.5 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Copy Recurring Button */}
            <button
              onClick={onCopyRecurringToNextMonth}
              title={t.copyRecurring}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200 transition-colors shadow-2xs cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">{t.copyRecurring}</span>
            </button>

            {/* Budget Goals Modal Button */}
            <button
              onClick={onOpenBudgetModal}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg border border-amber-200 transition-colors shadow-2xs cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.budgetAndGoals}</span>
            </button>

            {/* Google Sheets Sync Button */}
            {onSyncGoogleSheets && (
              <button
                onClick={onSyncGoogleSheets}
                title={t.syncSheet}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 transition-colors shadow-2xs cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden lg:inline">{t.syncSheet}</span>
              </button>
            )}

            {/* CSV Export & Import */}
            <div className="flex items-center space-x-1">
              <button
                onClick={onExportCSV}
                title="CSV"
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                title="CSV Import"
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={onImportCSV}
              />

              <button
                onClick={onResetData}
                title="Reset"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Primary Action Button: Add Transaction */}
            <button
              onClick={onOpenNewTransaction}
              className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newTransaction}</span>
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};

