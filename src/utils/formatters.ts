import { Transaction, MonthlySummary, Category, CurrencyCode, CurrencyOption } from '../types';

export const CURRENCY_OPTIONS: Record<CurrencyCode, CurrencyOption> = {
  BRL: { code: 'BRL', symbol: 'R$', name: 'Real (R$)', locale: 'pt-BR' },
  USD: { code: 'USD', symbol: '$', name: 'Dólar ($)', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (€)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'Libra (£)', locale: 'en-GB' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Iene (¥)', locale: 'ja-JP' },
};

export const FX_RATES_TO_BRL: Record<CurrencyCode, number> = {
  BRL: 1.0,
  USD: 5.60,
  EUR: 6.10,
  GBP: 7.20,
  JPY: 0.036,
};

export const convertToCurrency = (
  amount: number,
  fromCurr: CurrencyCode = 'BRL',
  toCurr: CurrencyCode = 'BRL'
): number => {
  if (fromCurr === toCurr) return amount;
  const fromRate = FX_RATES_TO_BRL[fromCurr] || 1.0;
  const toRate = FX_RATES_TO_BRL[toCurr] || 1.0;
  const amountInBRL = amount * fromRate;
  return amountInBRL / toRate;
};

export const formatCurrency = (value: number, currencyCode: CurrencyCode = 'BRL'): string => {
  const config = CURRENCY_OPTIONS[currencyCode] || CURRENCY_OPTIONS.BRL;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
  }).format(value);
};

export const formatDateBR = (dateString: string): string => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  if (!year || !month || !day) return dateString;
  return `${day}/${month}/${year}`;
};

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const SHORT_MONTH_NAMES = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pix: 'PIX',
  cartao_credito: 'Cartão de Crédito',
  cartao_debito: 'Cartão de Débito',
  debito_conta: 'Débito em Conta / Automático',
  boleto: 'Boleto Bancário',
  dinheiro: 'Dinheiro Espécie',
  transferencia: 'TED / DOC',
};

export const calculateMonthlySummary = (transactions: Transaction[]): MonthlySummary => {
  let totalIncome = 0;
  let totalExpense = 0;
  let totalFixed = 0;
  let totalVariable = 0;
  let pendingExpense = 0;
  let paidExpense = 0;

  transactions.forEach((tx) => {
    if (tx.type === 'receita') {
      totalIncome += tx.amount;
    } else if (tx.type === 'despesa') {
      totalExpense += tx.amount;
      if (tx.nature === 'fixa') {
        totalFixed += tx.amount;
      } else {
        totalVariable += tx.amount;
      }

      if (tx.status === 'pago') {
        paidExpense += tx.amount;
      } else {
        pendingExpense += tx.amount;
      }
    }
  });

  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  return {
    totalIncome,
    totalExpense,
    balance,
    totalFixed,
    totalVariable,
    pendingExpense,
    paidExpense,
    savingsRate,
  };
};

export const exportToCSV = (
  transactions: Transaction[],
  categories: Category[],
  currencyCode: CurrencyCode = 'BRL'
): void => {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const symbol = CURRENCY_OPTIONS[currencyCode]?.symbol || 'R$';
  
  const headers = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Natureza', `Valor (${symbol})`, 'Status', 'Forma de Pagamento', 'Observações'];
  
  const rows = transactions.map((t) => [
    formatDateBR(t.date),
    `"${t.description.replace(/"/g, '""')}"`,
    `"${categoryMap.get(t.categoryId) || 'Sem Categoria'}"`,
    t.type === 'receita' ? 'Receita' : 'Despesa',
    t.nature === 'fixa' ? 'Fixa' : 'Variável',
    t.amount.toFixed(2).replace('.', ','),
    t.status === 'pago' ? 'Pago' : 'Pendente',
    PAYMENT_METHOD_LABELS[t.paymentMethod] || t.paymentMethod,
    `"${(t.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `controle_custos_domesticos_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
