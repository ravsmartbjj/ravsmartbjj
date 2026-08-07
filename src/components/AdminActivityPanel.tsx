import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { ActivityLog, UserSession, User } from '../types';
import {
  Users,
  Clock,
  Activity,
  Search,
  Filter,
  ShieldCheck,
  User as UserIcon,
  Eye,
  PlusCircle,
  Edit3,
  Trash2,
  Download,
  LogIn,
  LogOut,
  Radio,
  X,
  ChevronRight,
  ArrowRight,
  Sparkles,
  UserCheck,
} from 'lucide-react';

export const AdminActivityPanel: React.FC = () => {
  const { allUsers, allSessions, allLogs } = useAuth();
  const { t } = useLanguage();

  const [selectedUserId, setSelectedUserId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal state for viewing individual user timeline
  const [timelineUser, setTimelineUser] = useState<User | null>(null);

  // Format seconds to human readable
  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins < 60) return `${mins}m ${secs}s`;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hours}h ${remMins}m`;
  };

  // Format date time
  const formatDateTime = (isoString?: string) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // Filter sessions and logs by selected user and query
  const filteredSessions = allSessions.filter((sess) => {
    if (selectedUserId !== 'all' && sess.userId !== selectedUserId) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        sess.userName.toLowerCase().includes(q) ||
        sess.userEmail.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredLogs = allLogs.filter((log) => {
    if (selectedUserId !== 'all' && log.userId !== selectedUserId) return false;
    if (categoryFilter !== 'all' && log.category !== categoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        log.userName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        (log.details && log.details.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Calculate metrics
  const totalUsersCount = allUsers.length;
  const totalSessionsCount = allSessions.length;
  const activeNowCount = allSessions.filter((s) => !s.logoutAt).length;

  const totalDurationSum = allSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
  const avgDurationSec = totalSessionsCount > 0 ? Math.round(totalDurationSum / totalSessionsCount) : 0;

  // Icon mapping for log category
  const getCategoryIcon = (category: ActivityLog['category']) => {
    switch (category) {
      case 'auth':
        return <LogIn className="w-4 h-4 text-emerald-400" />;
      case 'view':
        return <Eye className="w-4 h-4 text-blue-400" />;
      case 'create':
        return <PlusCircle className="w-4 h-4 text-emerald-400" />;
      case 'edit':
        return <Edit3 className="w-4 h-4 text-amber-400" />;
      case 'delete':
        return <Trash2 className="w-4 h-4 text-rose-400" />;
      case 'export':
        return <Download className="w-4 h-4 text-purple-400" />;
      case 'filter':
        return <Filter className="w-4 h-4 text-cyan-400" />;
      default:
        return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const selectedUserObj = allUsers.find((u) => u.id === selectedUserId);

  // Open individual timeline modal for a given user ID or User object
  const handleOpenIndividualTimeline = (userId: string) => {
    const targetUser = allUsers.find((u) => u.id === userId);
    if (targetUser) {
      setTimelineUser(targetUser);
    }
  };

  return (
    <div className="space-y-6">
      {/* Panel Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
                <span>{t.activityTitle}</span>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                  Exclusivo Administrador
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Clique sobre qualquer usuário para abrir a **Linha do Tempo Individual** detalhada de acessos e ações.
              </p>
            </div>
          </div>
        </div>

        {/* Top Activity KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{t.totalUsers}</span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{totalUsersCount}</div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium">Contas cadastradas</div>
          </div>

          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{t.activeSessions}</span>
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-400">{activeNowCount}</div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium">
              Sessões online no momento
            </div>
          </div>

          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{t.totalLogs}</span>
              <Activity className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-amber-300">{allLogs.length}</div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium">Ações registradas</div>
          </div>

          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>{t.avgTimeOnline}</span>
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-purple-300">
              {formatDuration(avgDurationSec)}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-medium">Por sessão de acesso</div>
          </div>
        </div>
      </div>

      {/* Users Quick Cards Bar - Clickable User Selection */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Usuários Cadastrados (Clique para ver a Linha do Tempo)
            </h3>
          </div>
          {selectedUserId !== 'all' && (
            <button
              onClick={() => setSelectedUserId('all')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline flex items-center space-x-1 cursor-pointer"
            >
              <span>Ver todos os usuários</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {allUsers.map((u) => {
            const userSessions = allSessions.filter((s) => s.userId === u.id);
            const userLogs = allLogs.filter((l) => l.userId === u.id);
            const isOnline = userSessions.some((s) => !s.logoutAt);
            const isSelected = selectedUserId === u.id;

            return (
              <div
                key={u.id}
                onClick={() => handleOpenIndividualTimeline(u.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? 'bg-emerald-50/80 border-emerald-500 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-sm shadow-2xs">
                      {u.name.charAt(0)}
                    </div>
                    {isOnline ? (
                      <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                    ) : (
                      <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-slate-400 border-2 border-white rounded-full" />
                    )}
                  </div>
                  <div className="truncate">
                    <div className="font-bold text-slate-800 text-xs truncate group-hover:text-emerald-700 transition-colors">
                      {u.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{u.email}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-medium">
                      {userLogs.length} ações • {userSessions.length} sessões
                    </div>
                  </div>
                </div>

                <div className="p-1.5 bg-white rounded-lg border border-slate-200 text-slate-400 group-hover:text-emerald-600 group-hover:border-emerald-300 transition-colors shrink-0 ml-2">
                  <Activity className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto flex-1">
          {/* User selector */}
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-700">{t.filterUser}:</span>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg py-1.5 px-3 text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="all">{t.allUsersFilter}</option>
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>

          {/* Action category filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-700">{t.colCategoryType}:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg py-1.5 px-3 text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="all">Todas as Ações</option>
              <option value="auth">Autenticação / Login</option>
              <option value="view">Consultas e Visualizações</option>
              <option value="create">Criações de Lançamentos</option>
              <option value="edit">Edição de Registros</option>
              <option value="delete">Exclusão de Registros</option>
              <option value="export">Exportação CSV</option>
              <option value="filter">Aplicação de Filtros</option>
            </select>
          </div>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por usuário ou ação..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded-lg py-1.5 pl-8 pr-3 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Selected User Banner (if specific user is filtered) */}
      {selectedUserObj && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between text-xs text-emerald-900">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>
              Filtrando sessões e linha do tempo para: <strong>{selectedUserObj.name}</strong> ({selectedUserObj.email})
            </span>
          </div>
          <button
            onClick={() => handleOpenIndividualTimeline(selectedUserObj.id)}
            className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer shadow-2xs flex items-center space-x-1"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Abrir Linha do Tempo Completa</span>
          </button>
        </div>
      )}

      {/* User Sessions Table (Acessos e Tempo Online) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Histórico de Sessões e Tempo de Permanência Online
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {filteredSessions.length} sessões encontradas (Clique no usuário para ver a linha do tempo)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">{t.colUser}</th>
                <th className="py-3 px-4">{t.colLoginTime}</th>
                <th className="py-3 px-4">{t.colLogoutTime}</th>
                <th className="py-3 px-4">{t.colDuration}</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Linha do Tempo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-medium">
                    Nenhuma sessão encontrada para os filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((sess) => {
                  const isOnline = !sess.logoutAt;

                  return (
                    <tr
                      key={sess.id}
                      onClick={() => handleOpenIndividualTimeline(sess.userId)}
                      className="hover:bg-emerald-50/50 transition-colors cursor-pointer group"
                      title="Clique para abrir a linha do tempo individual deste usuário"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs uppercase shadow-2xs group-hover:bg-emerald-600 transition-colors">
                            {sess.userName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 group-hover:text-emerald-700 transition-colors flex items-center space-x-1.5">
                              <span>{sess.userName}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <div className="text-[11px] text-slate-500">{sess.userEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {formatDateTime(sess.loginAt)}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {sess.logoutAt ? formatDateTime(sess.logoutAt) : formatDateTime(sess.lastActiveAt)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 font-mono">
                          {formatDuration(sess.durationSeconds)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isOnline ? (
                          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            <span>{t.statusOnline}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-300">
                            <span>{t.statusOffline}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenIndividualTimeline(sess.userId);
                          }}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 hover:border-emerald-600 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer"
                        >
                          <Activity className="w-3.5 h-3.5" />
                          <span>Ver Linha do Tempo</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Action Timeline (O que Fizeram e Consultaram - Visão Geral ou Filtrada) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              {t.recentActivityTimeline} (Ações e Consultas em Tempo Real)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {filteredLogs.length} ações registradas
          </span>
        </div>

        <div className="p-6">
          {filteredLogs.length === 0 ? (
            <div className="py-8 text-center text-slate-400 font-medium">
              {t.noActivityLogs}
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-200 ml-4 space-y-6">
              {filteredLogs.map((log) => (
                <div key={log.id} className="relative pl-6 group">
                  {/* Timeline dot */}
                  <div className="absolute -left-3 top-0.5 p-1 bg-white border-2 border-slate-300 group-hover:border-emerald-500 rounded-full shadow-2xs transition-colors">
                    {getCategoryIcon(log.category)}
                  </div>

                  <div className="bg-slate-50 group-hover:bg-slate-100/80 p-3.5 rounded-xl border border-slate-200 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenIndividualTimeline(log.userId)}
                          className="font-bold text-slate-800 text-xs hover:text-emerald-600 underline cursor-pointer"
                        >
                          {log.userName}
                        </button>
                        <span className="text-slate-400 text-[11px]">({log.userEmail})</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {formatDateTime(log.timestamp)}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-slate-700 mt-0.5">
                      {log.action}
                    </div>

                    {log.details && (
                      <div className="mt-2 text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200 font-mono">
                        {log.details}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Individual User Activity & Timeline Modal */}
      {timelineUser && (
        <UserTimelineModal
          user={timelineUser}
          userSessions={allSessions.filter((s) => s.userId === timelineUser.id)}
          userLogs={allLogs.filter((l) => l.userId === timelineUser.id)}
          onClose={() => setTimelineUser(null)}
          formatDuration={formatDuration}
          formatDateTime={formatDateTime}
          getCategoryIcon={getCategoryIcon}
        />
      )}
    </div>
  );
};

// Sub-component: Individual User Timeline Modal
interface UserTimelineModalProps {
  user: User;
  userSessions: UserSession[];
  userLogs: ActivityLog[];
  onClose: () => void;
  formatDuration: (sec: number) => string;
  formatDateTime: (iso?: string) => string;
  getCategoryIcon: (cat: ActivityLog['category']) => React.ReactNode;
}

const UserTimelineModal: React.FC<UserTimelineModalProps> = ({
  user,
  userSessions,
  userLogs,
  onClose,
  formatDuration,
  formatDateTime,
  getCategoryIcon,
}) => {
  const [modalCategoryFilter, setModalCategoryFilter] = useState<string>('all');
  const [modalSearch, setModalSearch] = useState<string>('');

  const isOnline = userSessions.some((s) => !s.logoutAt);
  const totalUserSeconds = userSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

  const filteredUserLogs = userLogs.filter((log) => {
    if (modalCategoryFilter !== 'all' && log.category !== modalCategoryFilter) return false;
    if (modalSearch) {
      const q = modalSearch.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        (log.details && log.details.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-bold text-lg">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-white tracking-tight">{user.name}</h3>
                {user.role === 'admin' ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full">
                    Administrador
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded-full">
                    Usuário Padrão
                  </span>
                )}
                {isOnline ? (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-[10px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Online Agora</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full text-[10px] font-medium">
                    Offline
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Summary KPI Bar */}
        <div className="grid grid-cols-3 bg-slate-50 border-b border-slate-200 p-4 gap-4 text-xs shrink-0">
          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <div className="text-slate-500 text-[11px] font-semibold">Total de Sessões</div>
            <div className="text-lg font-extrabold text-slate-800 mt-0.5">
              {userSessions.length} acessos
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <div className="text-slate-500 text-[11px] font-semibold">Tempo Total de Permanência</div>
            <div className="text-lg font-extrabold text-emerald-600 mt-0.5">
              {formatDuration(totalUserSeconds)}
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <div className="text-slate-500 text-[11px] font-semibold">Total de Ações Gravadas</div>
            <div className="text-lg font-extrabold text-purple-600 mt-0.5">
              {userLogs.length} atividades
            </div>
          </div>
        </div>

        {/* Modal Body: Controls & Timeline */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <span className="font-semibold text-slate-700">Filtrar por tipo:</span>
              <select
                value={modalCategoryFilter}
                onChange={(e) => setModalCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg py-1 px-2.5 text-xs text-slate-700 font-medium focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="all">Todas as Ações</option>
                <option value="auth">Autenticação</option>
                <option value="view">Visualizações / Consultas</option>
                <option value="create">Criação de Dados</option>
                <option value="edit">Edição / Atualização</option>
                <option value="delete">Exclusão</option>
                <option value="export">Exportação</option>
                <option value="filter">Filtros</option>
              </select>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar ação..."
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-1 pl-8 pr-3 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Linha do Tempo de Atividades do Usuário</span>
            </h4>

            {filteredUserLogs.length === 0 ? (
              <div className="py-12 text-center text-slate-400 font-medium bg-slate-50 rounded-xl border border-slate-200">
                Nenhuma ação encontrada para este usuário com os filtros selecionados.
              </div>
            ) : (
              <div className="relative border-l-2 border-emerald-200 ml-4 space-y-4">
                {filteredUserLogs.map((log) => (
                  <div key={log.id} className="relative pl-6 group">
                    {/* Dot */}
                    <div className="absolute -left-3 top-0.5 p-1 bg-white border-2 border-emerald-500 rounded-full shadow-2xs">
                      {getCategoryIcon(log.category)}
                    </div>

                    <div className="bg-slate-50 group-hover:bg-slate-100 p-3.5 rounded-xl border border-slate-200 transition-all">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-slate-800 text-xs">
                          {log.action}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {formatDateTime(log.timestamp)}
                        </span>
                      </div>

                      {log.details && (
                        <div className="mt-2 text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200 font-mono">
                          {log.details}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            Fechar Linha do Tempo
          </button>
        </div>
      </div>
    </div>
  );
};

