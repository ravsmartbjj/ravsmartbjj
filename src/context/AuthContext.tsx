import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserSession, ActivityLog, UserRole } from '../types';

interface AuthContextType {
  currentUser: User | null;
  currentSession: UserSession | null;
  allUsers: User[];
  allSessions: UserSession[];
  allLogs: ActivityLog[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, password: string, role?: UserRole) => boolean;
  updatePassword: (currentPassword: string, newPassword: string) => { success: boolean; message: string };
  updateProfile: (name: string, email: string) => { success: boolean; message: string };
  logActivity: (action: string, category: ActivityLog['category'], details?: string) => void;
}

const DEFAULT_USERS: (User & { password: string })[] = [
  {
    id: 'user_admin_01',
    name: 'Carlos Mendes (Admin)',
    email: 'admin@lar.com',
    password: 'admin',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
  {
    id: 'user_member_02',
    name: 'Mariana Souza (Membro)',
    email: 'mariana@lar.com',
    password: '123',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    createdAt: '2026-01-15T10:30:00.000Z',
  },
  {
    id: 'user_member_03',
    name: 'Roberto Silva (Membro)',
    email: 'roberto@lar.com',
    password: '123',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    createdAt: '2026-02-01T14:15:00.000Z',
  },
];

const INITIAL_SESSIONS: UserSession[] = [
  {
    id: 'sess_hist_1',
    userId: 'user_member_02',
    userName: 'Mariana Souza (Membro)',
    userEmail: 'mariana@lar.com',
    loginAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    logoutAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    durationSeconds: 1500, // 25 min
    deviceInfo: 'Chrome / Windows 11',
  },
  {
    id: 'sess_hist_2',
    userId: 'user_member_03',
    userName: 'Roberto Silva (Membro)',
    userEmail: 'roberto@lar.com',
    loginAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    logoutAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    lastActiveAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    durationSeconds: 1500, // 25 min
    deviceInfo: 'Safari / macOS',
  },
];

const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log_hist_1',
    sessionId: 'sess_hist_1',
    userId: 'user_member_02',
    userName: 'Mariana Souza (Membro)',
    userEmail: 'mariana@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 118).toISOString(),
    action: 'Efetuou login no sistema',
    category: 'auth',
    details: 'Login via formulário com credenciais válidas',
  },
  {
    id: 'log_hist_2',
    sessionId: 'sess_hist_1',
    userId: 'user_member_02',
    userName: 'Mariana Souza (Membro)',
    userEmail: 'mariana@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    action: 'Consultou gastos do mês de Agosto/2026',
    category: 'filter',
    details: 'Filtro aplicado: Mês = Agosto/2026',
  },
  {
    id: 'log_hist_3',
    sessionId: 'sess_hist_1',
    userId: 'user_member_02',
    userName: 'Mariana Souza (Membro)',
    userEmail: 'mariana@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 105).toISOString(),
    action: 'Adicionou novo lançamento: Supermercado Assaí (R$ 480,00)',
    category: 'create',
    details: 'Categoria: Alimentação, Natureza: Variável, Status: Pago',
  },
  {
    id: 'log_hist_4',
    sessionId: 'sess_hist_2',
    userId: 'user_member_03',
    userName: 'Roberto Silva (Membro)',
    userEmail: 'roberto@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 44).toISOString(),
    action: 'Efetuou login no sistema',
    category: 'auth',
  },
  {
    id: 'log_hist_5',
    sessionId: 'sess_hist_2',
    userId: 'user_member_03',
    userName: 'Roberto Silva (Membro)',
    userEmail: 'roberto@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    action: 'Consultou detalhamento da categoria Alimentação',
    category: 'view',
    details: 'Visualizou modal de detalhamento da categoria',
  },
  {
    id: 'log_hist_6',
    sessionId: 'sess_hist_2',
    userId: 'user_member_03',
    userName: 'Roberto Silva (Membro)',
    userEmail: 'roberto@lar.com',
    timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    action: 'Exportou relatório financeiro em formato CSV',
    category: 'export',
  },
];

const LOCAL_USERS_KEY = 'lar_app_users_v1';
const LOCAL_SESSIONS_KEY = 'lar_app_sessions_v1';
const LOCAL_LOGS_KEY = 'lar_app_activity_logs_v1';
const LOCAL_CURRENT_USER_KEY = 'lar_app_current_user_v1';
const LOCAL_CURRENT_SESS_KEY = 'lar_app_current_session_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<(User & { password: string })[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_USERS_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_CURRENT_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [sessions, setSessions] = useState<UserSession[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_SESSIONS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_SESSIONS;
    } catch {
      return INITIAL_SESSIONS;
    }
  });

  const [currentSession, setCurrentSession] = useState<UserSession | null>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_CURRENT_SESS_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_LOGS_KEY);
      return stored ? JSON.parse(stored) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(LOCAL_CURRENT_USER_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(LOCAL_CURRENT_SESS_KEY, JSON.stringify(currentSession));
  }, [currentSession]);

  useEffect(() => {
    localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(activityLogs));
  }, [activityLogs]);

  // Active Session Heartbeat timer: update time online every 5 seconds
  useEffect(() => {
    if (!currentUser || !currentSession) return;

    const interval = setInterval(() => {
      const now = new Date();
      const loginDate = new Date(currentSession.loginAt);
      const diffSec = Math.max(0, Math.floor((now.getTime() - loginDate.getTime()) / 1000));

      const updatedSess: UserSession = {
        ...currentSession,
        lastActiveAt: now.toISOString(),
        durationSeconds: diffSec,
      };

      setCurrentSession(updatedSess);
      setSessions((prev) => prev.map((s) => (s.id === updatedSess.id ? updatedSess : s)));
    }, 5000);

    return () => clearInterval(interval);
  }, [currentUser, currentSession]);

  const logActivity = (action: string, category: ActivityLog['category'], details?: string) => {
    if (!currentUser || !currentSession) return;

    const newLog: ActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sessionId: currentSession.id,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      timestamp: new Date().toISOString(),
      action,
      category,
      details,
    };

    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const login = (email: string, pass: string): boolean => {
    const found = users.find(
      (u) => u.email.toLowerCase().trim() === email.toLowerCase().trim() && u.password === pass
    );

    if (!found) return false;

    const { password: _, ...cleanUser } = found;

    const nowIso = new Date().toISOString();
    const newSession: UserSession = {
      id: `sess_${Date.now()}`,
      userId: cleanUser.id,
      userName: cleanUser.name,
      userEmail: cleanUser.email,
      loginAt: nowIso,
      lastActiveAt: nowIso,
      durationSeconds: 0,
      deviceInfo: navigator.userAgent.includes('Mobile') ? 'Mobile Browser' : 'Desktop Browser',
    };

    setCurrentUser(cleanUser);
    setCurrentSession(newSession);
    setSessions((prev) => [newSession, ...prev]);

    // Initial Login activity log
    const initialLog: ActivityLog = {
      id: `log_${Date.now()}`,
      sessionId: newSession.id,
      userId: cleanUser.id,
      userName: cleanUser.name,
      userEmail: cleanUser.email,
      timestamp: nowIso,
      action: `Efetuou login no sistema (${cleanUser.role === 'admin' ? 'Administrador' : 'Usuário'})`,
      category: 'auth',
      details: `Sessão iniciada em ${new Date().toLocaleTimeString('pt-BR')}`,
    };

    setActivityLogs((prev) => [initialLog, ...prev]);
    return true;
  };

  const logout = () => {
    if (currentUser && currentSession) {
      const nowIso = new Date().toISOString();
      const closedSession: UserSession = {
        ...currentSession,
        logoutAt: nowIso,
        lastActiveAt: nowIso,
      };

      setSessions((prev) => prev.map((s) => (s.id === closedSession.id ? closedSession : s)));

      // Add logout event log
      const logoutLog: ActivityLog = {
        id: `log_${Date.now()}`,
        sessionId: closedSession.id,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        timestamp: nowIso,
        action: 'Encerrou a sessão (Logout)',
        category: 'auth',
        details: `Sessão finalizada com tempo total de ${Math.floor(closedSession.durationSeconds / 60)} min`,
      };

      setActivityLogs((prev) => [logoutLog, ...prev]);
    }

    setCurrentUser(null);
    setCurrentSession(null);
  };

  const register = (
    name: string,
    email: string,
    pass: string,
    role: UserRole = 'user'
  ): boolean => {
    const exists = users.some((u) => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (exists) return false;

    const newUserWithPass = {
      id: `user_${Date.now()}`,
      name,
      email,
      password: pass,
      role,
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUserWithPass]);
    return true;
  };

  const updatePassword = (
    currentPassword: string,
    newPassword: string
  ): { success: boolean; message: string } => {
    if (!currentUser) {
      return { success: false, message: 'Nenhum usuário autenticado.' };
    }

    const userInDb = users.find((u) => u.id === currentUser.id);
    if (!userInDb) {
      return { success: false, message: 'Usuário não encontrado.' };
    }

    if (userInDb.password !== currentPassword) {
      return { success: false, message: 'A senha atual está incorreta.' };
    }

    if (!newPassword || newPassword.trim().length < 3) {
      return { success: false, message: 'A nova senha deve ter pelo menos 3 caracteres.' };
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, password: newPassword } : u))
    );

    logActivity('Alterou a senha de acesso', 'auth', 'Senha de usuário atualizada com sucesso');
    return { success: true, message: 'Senha alterada com sucesso!' };
  };

  const updateProfile = (
    name: string,
    email: string
  ): { success: boolean; message: string } => {
    if (!currentUser) {
      return { success: false, message: 'Nenhum usuário autenticado.' };
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      return { success: false, message: 'Nome e E-mail não podem ficar vazios.' };
    }

    const emailExists = users.some(
      (u) => u.id !== currentUser.id && u.email.toLowerCase() === cleanEmail
    );
    if (emailExists) {
      return { success: false, message: 'Este e-mail já está sendo utilizado por outra conta.' };
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, name: cleanName, email: cleanEmail } : u))
    );

    const updatedUser = { ...currentUser, name: cleanName, email: cleanEmail };
    setCurrentUser(updatedUser);

    logActivity('Atualizou os dados do perfil', 'edit', `Novo nome: ${cleanName}, Novo e-mail: ${cleanEmail}`);
    return { success: true, message: 'Perfil atualizado com sucesso!' };
  };

  const allUsers = users.map(({ password: _, ...u }) => u);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentSession,
        allUsers,
        allSessions: sessions,
        allLogs: activityLogs,
        login,
        logout,
        register,
        updatePassword,
        updateProfile,
        logActivity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
