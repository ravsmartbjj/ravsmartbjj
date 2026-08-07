import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS, LanguageCode } from '../i18n/translations';
import { Lock, Mail, ShieldCheck, UserCheck, KeyRound, Sparkles, UserPlus, Globe } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, register } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'login') {
      const ok = login(email, password);
      if (!ok) {
        setError(t.invalidCredentials);
      }
    } else {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError('Preencha todos os campos para cadastrar.');
        return;
      }
      // New registered users are strictly standard users ('user'). Admin is reserved for the app creator.
      const registered = register(name, email, password, 'user');
      if (registered) {
        setSuccessMsg('Conta de usuário criada com sucesso! Você já pode realizar o login.');
        setMode('login');
        setPassword('');
      } else {
        setError('Este e-mail já está cadastrado no sistema.');
      }
    }
  };

  const handleQuickLogin = (quickEmail: string, quickPass: string) => {
    setError(null);
    login(quickEmail, quickPass);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Decorative Blur circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Language selector in top right */}
      <div className="absolute top-4 right-4 z-20 flex items-center space-x-2 bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700">
        <Globe className="w-4 h-4 text-slate-400" />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className="bg-transparent text-xs text-slate-200 border-none font-medium focus:ring-0 cursor-pointer"
        >
          {Object.values(LANGUAGE_OPTIONS).map((opt) => (
            <option key={opt.code} value={opt.code} className="bg-slate-800 text-slate-200">
              {opt.flag} {opt.name}
            </option>
          ))}
        </select>
      </div>

      <div className="w-full max-w-md bg-slate-800/90 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden z-10">
        {/* Top Header Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-slate-800 to-slate-800/50 border-b border-slate-700/80 text-center relative">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 mb-4 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {t.appTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            {t.loginSubtitle}
          </p>
        </div>

        {/* Quick Demo Credentials Bar */}
        <div className="p-4 bg-slate-900/60 border-b border-slate-700/60 flex flex-col space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center flex items-center justify-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Acesso Rápido de Teste (Clique para entrar)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@lar.com', 'admin')}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-semibold transition-all cursor-pointer group"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span>Admin (Carlos)</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('mariana@lar.com', '123')}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 rounded-xl text-xs font-semibold transition-all cursor-pointer group"
            >
              <UserCheck className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
              <span>Usuário (Mariana)</span>
            </button>
          </div>
        </div>

        {/* Login / Register Toggle Tabs */}
        <div className="flex border-b border-slate-700/80 bg-slate-800">
          <button
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              mode === 'login'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.btnLogin}
          </button>
          <button
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              mode === 'register'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.quickRegister}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 font-medium text-center">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 font-medium text-center">
              {successMsg}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Nome Completo
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[11px] text-blue-300">
              Novos cadastros são criados com perfil de <strong>Usuário Padrão</strong>. O perfil de Administrador é exclusivo do criador do aplicativo.
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl transition-all shadow-lg shadow-emerald-900/30 cursor-pointer flex items-center justify-center space-x-2 mt-2"
          >
            {mode === 'login' ? (
              <>
                <Lock className="w-4 h-4" />
                <span>{t.btnLogin}</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{t.quickRegister}</span>
              </>
            )}
          </button>
        </form>

        <div className="p-4 bg-slate-900/80 border-t border-slate-700/80 text-center">
          <p className="text-[11px] text-slate-400">
            Acesso protegido por autenticação. O Administrador do sistema possui acesso à auditoria de atividades.
          </p>
        </div>
      </div>
    </div>
  );
};
