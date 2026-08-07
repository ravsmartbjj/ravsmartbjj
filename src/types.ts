export type TransactionType = 'despesa' | 'receita';

export type NatureType = 'fixa' | 'variavel';

export type PaymentStatus = 'pago' | 'pendente';

export type PaymentMethod = 'pix' | 'cartao_credito' | 'cartao_debito' | 'debito_conta' | 'boleto' | 'dinheiro' | 'transferencia';

export type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'JPY';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon identifier
  color: string; // Hex color or Tailwind color class
  monthlyBudget: number; // Target monthly limit in BRL
  nature: NatureType;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  categoryId: string;
  type: TransactionType;
  nature: NatureType;
  amount: number; // Positive number
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  notes?: string;
  recurring?: boolean;
}

export interface FilterOptions {
  month: number; // 0 = Jan, 11 = Dec, -1 = Todos os meses
  year: number; // e.g. 2026
  categoryId: string; // 'all' or specific category ID
  type: 'all' | TransactionType;
  nature: 'all' | NatureType;
  status: 'all' | PaymentStatus;
  searchQuery: string;
}

export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  totalFixed: number;
  totalVariable: number;
  pendingExpense: number;
  paidExpense: number;
  savingsRate: number; // % saved of total income
}

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface UserSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  loginAt: string;
  logoutAt?: string;
  lastActiveAt: string;
  durationSeconds: number;
  deviceInfo?: string;
}

export interface ActivityLog {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  timestamp: string;
  action: string;
  category: 'auth' | 'view' | 'create' | 'edit' | 'delete' | 'export' | 'filter';
  details?: string;
}

export type InvestmentCategory = 'reserva' | 'renda_fixa' | 'renda_variavel';

export interface InvestmentAsset {
  id: string;
  category: InvestmentCategory;
  name: string; // e.g., "Tesouro Selic 2029", "PETR4", "CDB 110% CDI Nubank"
  institution: string; // e.g., "Nubank", "XP", "Clear", "Itaú"
  amountInvested: number; // Original capital invested
  currentValue: number; // Current total value
  currency?: CurrencyCode; // Currency for this specific investment (e.g. BRL, USD, EUR, GBP, JPY)

  // Fixed Income fields
  yieldRate?: string; // e.g., "100% CDI", "12% a.a.", "IPCA + 6.2%"
  maturityDate?: string; // YYYY-MM-DD
  liquidity?: string; // "Diária", "D+0", "No Vencimento"
  fixedType?: 'CDB' | 'Tesouro' | 'LCI/LCA' | 'Debênture' | 'Outros';

  // Variable Income fields
  ticker?: string; // e.g., "PETR4", "HGLG11", "IVVB11", "BTC"
  variableType?: 'Ação' | 'FII' | 'ETF' | 'Cripto' | 'Exterior';
  quantity?: number;
  averagePrice?: number;
  currentPrice?: number;
  dividendYieldAnnual?: number; // e.g. 8.5 (%)

  notes?: string;
  updatedAt: string;
}

export interface EmergencyReserveGoal {
  targetAmount: number;
  monthlyExpenseReference: number;
}
