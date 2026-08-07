export type LanguageCode = 'pt-BR' | 'en' | 'fr' | 'es';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  flag: string;
  shortCode: string;
}

export const LANGUAGE_OPTIONS: Record<LanguageCode, LanguageOption> = {
  'pt-BR': { code: 'pt-BR', name: 'Português (BR)', flag: '🇧🇷', shortCode: 'PT' },
  en: { code: 'en', name: 'English', flag: '🇺🇸', shortCode: 'EN' },
  fr: { code: 'fr', name: 'Français', flag: '🇫🇷', shortCode: 'FR' },
  es: { code: 'es', name: 'Español', flag: '🇪🇸', shortCode: 'ES' },
};

export interface Translations {
  // App Header
  appTitle: string;
  appSubtitle: string;
  recordSingular: string;
  recordPlural: string;
  currencyLabel: string;
  languageLabel: string;
  allMonths: string;
  copyRecurring: string;
  budgetAndGoals: string;
  syncSheet: string;
  newTransaction: string;

  // Months
  months: string[];
  shortMonths: string[];

  // Transaction Fields & Types
  typeIncome: string;
  typeExpense: string;
  typeAll: string;

  natureFixed: string;
  natureVariable: string;
  natureAll: string;

  statusPaid: string;
  statusPending: string;
  statusAll: string;

  // Payment Methods
  paymentMethods: {
    pix: string;
    cartao_credito: string;
    cartao_debito: string;
    debito_conta: string;
    boleto: string;
    dinheiro: string;
    transferencia: string;
  };

  // KPI Cards
  kpiIncome: string;
  kpiIncomeSub: string;
  kpiExpense: string;
  kpiFixedVar: string;
  kpiBalance: string;
  kpiSavings: string;
  kpiBudgetCrown: string;
  kpiUnderBudget: string;
  kpiOverBudget: string;
  kpiViewDetails: string;

  // Insights Panel
  insightsTitle: string;
  insightsSubtitle: string;
  highestCostCenter: string;
  budgetAlerts: string;
  estimatedSavings: string;
  totalExpenseShare: string;
  noExceededBudgets: string;

  // Charts Dashboard
  tabCategories: string;
  tabEvolution: string;
  tabLimits: string;
  tabNature: string;
  expenseBreakdown: string;
  clickForDetails: string;
  shareOfTotal: string;

  // Spreadsheet Table
  searchPlaceholder: string;
  colDate: string;
  colDescription: string;
  colCategory: string;
  colType: string;
  colNature: string;
  colAmount: string;
  colStatus: string;
  colPaymentMethod: string;
  colActions: string;

  filterCategory: string;
  filterType: string;
  filterNature: string;
  filterStatus: string;
  allCategories: string;

  tableShowingItems: string;
  tablePaidTotal: string;
  tablePendingTotal: string;
  tableBalanceTotal: string;
  markPaid: string;
  markPending: string;
  edit: string;
  delete: string;
  noTransactionsFound: string;

  // Transaction Modal
  modalNewTitle: string;
  modalEditTitle: string;
  fieldDescription: string;
  fieldAmount: string;
  fieldDate: string;
  fieldType: string;
  fieldNature: string;
  fieldCategory: string;
  fieldPaymentMethod: string;
  fieldStatus: string;
  fieldNotes: string;
  fieldNotesPlaceholder: string;
  fieldRecurring: string;
  fieldRecurringDesc: string;
  btnCancel: string;
  btnSave: string;

  // Budget Manager Modal
  budgetManagerTitle: string;
  budgetManagerSubtitle: string;
  configuredCeiling: string;
  categoryNameHeader: string;
  natureHeader: string;
  limitHeader: string;
  btnClose: string;

  // Category Detail Modal
  catDetailTitle: string;
  catDetailSpent: string;
  catDetailCeiling: string;
  catDetailStatus: string;
  catDetailOverAlert: string;
  catDetailListTitle: string;

  // Auth & Admin Activity Tab
  loginTitle: string;
  loginSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  btnLogin: string;
  btnQuickAdminLogin: string;
  btnQuickUserLogin: string;
  invalidCredentials: string;
  logout: string;
  roleAdmin: string;
  roleUser: string;
  tabFinancial: string;
  tabActivity: string;
  tabInvestments: string;
  activityTitle: string;
  activitySubtitle: string;
  totalUsers: string;
  activeSessions: string;
  totalLogs: string;
  avgTimeOnline: string;
  filterUser: string;
  allUsersFilter: string;
  colUser: string;
  colLoginTime: string;
  colLogoutTime: string;
  colDuration: string;
  colAction: string;
  colCategoryType: string;
  statusOnline: string;
  statusOffline: string;
  recentActivityTimeline: string;
  noActivityLogs: string;
  quickRegister: string;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  'pt-BR': {
    appTitle: 'Controle de Custos Domésticos',
    appSubtitle: 'Planilha financeira com categorização e gráficos de consumo automático',
    recordSingular: 'registro',
    recordPlural: 'registros',
    currencyLabel: 'Moeda',
    languageLabel: 'Idioma',
    allMonths: 'Todos os Meses',
    copyRecurring: 'Copiar Recorrentes',
    budgetAndGoals: 'Metas & Tetos',
    syncSheet: 'Sincronizar Planilha',
    newTransaction: 'Novo Lançamento',

    months: [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ],
    shortMonths: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],

    typeIncome: 'Receita',
    typeExpense: 'Despesa',
    typeAll: 'Todos os Tipos',

    natureFixed: 'Fixa',
    natureVariable: 'Variável',
    natureAll: 'Todas as Naturezas',

    statusPaid: 'Pago',
    statusPending: 'Pendente',
    statusAll: 'Todos os Status',

    paymentMethods: {
      pix: 'PIX',
      cartao_credito: 'Cartão de Crédito',
      cartao_debito: 'Cartão de Débito',
      debito_conta: 'Débito em Conta / Automático',
      boleto: 'Boleto Bancário',
      dinheiro: 'Dinheiro Espécie',
      transferencia: 'TED / DOC',
    },

    kpiIncome: 'Receitas',
    kpiIncomeSub: 'Entradas confirmadas',
    kpiExpense: 'Despesas Totais',
    kpiFixedVar: 'Fixas vs Variáveis',
    kpiBalance: 'Saldo Líquido',
    kpiSavings: 'Reserva de Emergência',
    kpiBudgetCrown: 'Teto de Gastos x Real',
    kpiUnderBudget: 'Dentro do teto previsto',
    kpiOverBudget: 'Atenção: Teto estourado',
    kpiViewDetails: 'Ver detalhamento completo',

    insightsTitle: 'Análise Inteligente de Consumo',
    insightsSubtitle: 'Resumo automático com base na planilha de custos do lar (Clique nos cards para abrir detalhes)',
    highestCostCenter: 'Maior Centro de Custo',
    budgetAlerts: 'Alertas de Teto de Gastos',
    estimatedSavings: 'Reserva de Emergência Estimada',
    totalExpenseShare: 'dos gastos do mês',
    noExceededBudgets: 'Todas as categorias dentro da meta',

    tabCategories: 'Consumo por Categoria',
    tabEvolution: 'Evolução Mensal',
    tabLimits: 'Metas e Limites',
    tabNature: 'Fixas x Variáveis',
    expenseBreakdown: 'Detalhamento dos Gastos',
    clickForDetails: 'Clique para ver detalhes',
    shareOfTotal: 'do total',

    searchPlaceholder: 'Buscar por descrição ou observações...',
    colDate: 'Data',
    colDescription: 'Descrição',
    colCategory: 'Categoria',
    colType: 'Tipo',
    colNature: 'Natureza',
    colAmount: 'Valor',
    colStatus: 'Status',
    colPaymentMethod: 'Pagamento',
    colActions: 'Ações',

    filterCategory: 'Categoria',
    filterType: 'Tipo',
    filterNature: 'Natureza',
    filterStatus: 'Status',
    allCategories: 'Todas as Categorias',

    tableShowingItems: 'Exibindo',
    tablePaidTotal: 'Total Pago',
    tablePendingTotal: 'Total Pendente',
    tableBalanceTotal: 'Saldo do Período',
    markPaid: 'Marcar como Pago',
    markPending: 'Marcar como Pendente',
    edit: 'Editar',
    delete: 'Excluir',
    noTransactionsFound: 'Nenhum lançamento encontrado para os filtros selecionados.',

    modalNewTitle: 'Novo Lançamento Financeiro',
    modalEditTitle: 'Editar Lançamento Financeiro',
    fieldDescription: 'Descrição do Lançamento',
    fieldAmount: 'Valor',
    fieldDate: 'Data de Vencimento / Competência',
    fieldType: 'Tipo de Lançamento',
    fieldNature: 'Natureza do Custo',
    fieldCategory: 'Categoria',
    fieldPaymentMethod: 'Forma de Pagamento',
    fieldStatus: 'Status de Pagamento',
    fieldNotes: 'Observações Adicionais',
    fieldNotesPlaceholder: 'Informações complementares, número de parcelas, etc...',
    fieldRecurring: 'Lançamento Fixo Recorrente',
    fieldRecurringDesc: 'Repete todo mês automaticamente',
    btnCancel: 'Cancelar',
    btnSave: 'Salvar Lançamento',

    budgetManagerTitle: 'Gerenciador de Tetos de Gastos por Categoria',
    budgetManagerSubtitle: 'Estipule limites mensais para cada categoria e acompanhe alertas em tempo real',
    configuredCeiling: 'Teto Total Configurado',
    categoryNameHeader: 'Categoria',
    natureHeader: 'Natureza',
    limitHeader: 'Teto Mensal',
    btnClose: 'Fechar',

    catDetailTitle: 'Detalhamento dos Lançamentos',
    catDetailSpent: 'Total Gasto',
    catDetailCeiling: 'Teto (Orçamento)',
    catDetailStatus: 'Status do Pagamento',
    catDetailOverAlert: 'Atenção: Os gastos nesta categoria ultrapassaram a meta em',
    catDetailListTitle: 'Lançamentos na Categoria',

    loginTitle: 'Acesso Restrito ao Aplicativo',
    loginSubtitle: 'Informe seu e-mail e senha para acessar o controle financeiro do lar',
    emailLabel: 'Endereço de E-mail',
    passwordLabel: 'Senha de Acesso',
    btnLogin: 'Entrar no Sistema',
    btnQuickAdminLogin: 'Entrar como Administrador',
    btnQuickUserLogin: 'Entrar como Usuário Padrão',
    invalidCredentials: 'E-mail ou senha incorretos. Tente novamente.',
    logout: 'Sair da Conta',
    roleAdmin: 'Administrador',
    roleUser: 'Usuário',
    tabFinancial: 'Painel',
    tabInvestments: 'Investimentos',
    tabActivity: 'Atividade',
    activityTitle: 'Monitoramento de Uso do Aplicativo',
    activitySubtitle: 'Histórico de acessos, tempo de permanência online e consultas realizadas por cada usuário',
    totalUsers: 'Total de Usuários',
    activeSessions: 'Sessões Registradas',
    totalLogs: 'Ações Monitoradas',
    avgTimeOnline: 'Tempo Média Online',
    filterUser: 'Filtrar por Usuário',
    allUsersFilter: 'Todos os Usuários',
    colUser: 'Usuário',
    colLoginTime: 'Horário de Acesso',
    colLogoutTime: 'Última Atividade / Saída',
    colDuration: 'Tempo Online',
    colAction: 'Ação / Consulta Realizada',
    colCategoryType: 'Categoria da Ação',
    statusOnline: 'Online Agora',
    statusOffline: 'Desconectado',
    recentActivityTimeline: 'Linha do Tempo de Atividades em Tempo Real',
    noActivityLogs: 'Nenhuma atividade registrada ainda.',
    quickRegister: 'Criar Nova Conta',
  },

  en: {
    appTitle: 'Household Cost Management',
    appSubtitle: 'Financial spreadsheet with categorization and automatic consumption charts',
    recordSingular: 'record',
    recordPlural: 'records',
    currencyLabel: 'Currency',
    languageLabel: 'Language',
    allMonths: 'All Months',
    copyRecurring: 'Copy Recurring',
    budgetAndGoals: 'Budgets & Limits',
    syncSheet: 'Sync Sheet',
    newTransaction: 'New Transaction',

    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],

    typeIncome: 'Income',
    typeExpense: 'Expense',
    typeAll: 'All Types',

    natureFixed: 'Fixed',
    natureVariable: 'Variable',
    natureAll: 'All Natures',

    statusPaid: 'Paid',
    statusPending: 'Pending',
    statusAll: 'All Statuses',

    paymentMethods: {
      pix: 'PIX / Instant Pay',
      cartao_credito: 'Credit Card',
      cartao_debito: 'Debit Card',
      debito_conta: 'Direct Debit / Auto-pay',
      boleto: 'Bank Slip / Bill',
      dinheiro: 'Cash',
      transferencia: 'Bank Transfer',
    },

    kpiIncome: 'Total Income',
    kpiIncomeSub: 'Confirmed income',
    kpiExpense: 'Total Expenses',
    kpiFixedVar: 'Fixed vs Variable',
    kpiBalance: 'Net Balance',
    kpiSavings: 'Savings',
    kpiBudgetCrown: 'Spending Ceiling vs Actual',
    kpiUnderBudget: 'Within budget limit',
    kpiOverBudget: 'Warning: Over budget limit',
    kpiViewDetails: 'View full breakdown',

    insightsTitle: 'Smart Consumption Analysis',
    insightsSubtitle: 'Automatic summary based on household cost sheet (Click cards for details)',
    highestCostCenter: 'Highest Cost Center',
    budgetAlerts: 'Budget Ceiling Alerts',
    estimatedSavings: 'Estimated Savings',
    totalExpenseShare: 'of monthly expenses',
    noExceededBudgets: 'All categories within budget limits',

    tabCategories: 'Expenses by Category',
    tabEvolution: 'Monthly Evolution',
    tabLimits: 'Limits & Goals',
    tabNature: 'Fixed vs Variable',
    expenseBreakdown: 'Expense Breakdown',
    clickForDetails: 'Click to view details',
    shareOfTotal: 'of total',

    searchPlaceholder: 'Search by description or notes...',
    colDate: 'Date',
    colDescription: 'Description',
    colCategory: 'Category',
    colType: 'Type',
    colNature: 'Nature',
    colAmount: 'Amount',
    colStatus: 'Status',
    colPaymentMethod: 'Payment Method',
    colActions: 'Actions',

    filterCategory: 'Category',
    filterType: 'Type',
    filterNature: 'Nature',
    filterStatus: 'Status',
    allCategories: 'All Categories',

    tableShowingItems: 'Showing',
    tablePaidTotal: 'Total Paid',
    tablePendingTotal: 'Total Pending',
    tableBalanceTotal: 'Period Balance',
    markPaid: 'Mark as Paid',
    markPending: 'Mark as Pending',
    edit: 'Edit',
    delete: 'Delete',
    noTransactionsFound: 'No transactions found for selected filters.',

    modalNewTitle: 'New Financial Transaction',
    modalEditTitle: 'Edit Financial Transaction',
    fieldDescription: 'Description',
    fieldAmount: 'Amount',
    fieldDate: 'Due / Execution Date',
    fieldType: 'Transaction Type',
    fieldNature: 'Cost Nature',
    fieldCategory: 'Category',
    fieldPaymentMethod: 'Payment Method',
    fieldStatus: 'Payment Status',
    fieldNotes: 'Additional Notes',
    fieldNotesPlaceholder: 'Additional info, installments, etc...',
    fieldRecurring: 'Recurring Fixed Expense',
    fieldRecurringDesc: 'Repeats every month automatically',
    btnCancel: 'Cancel',
    btnSave: 'Save Transaction',

    budgetManagerTitle: 'Category Budget Ceiling Manager',
    budgetManagerSubtitle: 'Set monthly limits for each expense category and track real-time alerts',
    configuredCeiling: 'Total Configured Ceiling',
    categoryNameHeader: 'Category',
    natureHeader: 'Nature',
    limitHeader: 'Monthly Ceiling',
    btnClose: 'Close',

    catDetailTitle: 'Transaction Breakdown',
    catDetailSpent: 'Total Spent',
    catDetailCeiling: 'Budget Ceiling',
    catDetailStatus: 'Payment Status',
    catDetailOverAlert: 'Warning: Expenses in this category exceeded the budget target by',
    catDetailListTitle: 'Transactions in Category',

    loginTitle: 'Restricted App Access',
    loginSubtitle: 'Enter your email and password to access household financial management',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    btnLogin: 'Sign In',
    btnQuickAdminLogin: 'Sign In as Administrator',
    btnQuickUserLogin: 'Sign In as Standard User',
    invalidCredentials: 'Invalid email or password. Please try again.',
    logout: 'Log Out',
    roleAdmin: 'Administrator',
    roleUser: 'User',
    tabFinancial: 'Dashboard',
    tabInvestments: 'Investments',
    tabActivity: 'Activity',
    activityTitle: 'App Usage Monitoring',
    activitySubtitle: 'Access history, time online, and actions/searches performed by each user',
    totalUsers: 'Total Users',
    activeSessions: 'Registered Sessions',
    totalLogs: 'Monitored Actions',
    avgTimeOnline: 'Avg Time Online',
    filterUser: 'Filter by User',
    allUsersFilter: 'All Users',
    colUser: 'User',
    colLoginTime: 'Login Time',
    colLogoutTime: 'Last Active / Logout',
    colDuration: 'Time Online',
    colAction: 'Action / Query Performed',
    colCategoryType: 'Action Type',
    statusOnline: 'Online Now',
    statusOffline: 'Offline',
    recentActivityTimeline: 'Real-time Activity Stream',
    noActivityLogs: 'No activity recorded yet.',
    quickRegister: 'Create New Account',
  },

  fr: {
    appTitle: 'Gestion des Coûts du Foyer',
    appSubtitle: 'Feuille de calcul financière avec catégorisation et graphiques automatiques',
    recordSingular: 'enregistrement',
    recordPlural: 'enregistrements',
    currencyLabel: 'Devise',
    languageLabel: 'Langue',
    allMonths: 'Tous les Mois',
    copyRecurring: 'Copier Récurrents',
    budgetAndGoals: 'Budgets & Plafonds',
    syncSheet: 'Synchroniser Feuille',
    newTransaction: 'Nouvelle Transaction',

    months: [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ],
    shortMonths: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],

    typeIncome: 'Revenu',
    typeExpense: 'Dépense',
    typeAll: 'Tous les Types',

    natureFixed: 'Fixe',
    natureVariable: 'Variable',
    natureAll: 'Toutes les Natures',

    statusPaid: 'Payé',
    statusPending: 'En Attente',
    statusAll: 'Tous les Statuts',

    paymentMethods: {
      pix: 'PIX / Paiement Instantané',
      cartao_credito: 'Carte de Crédit',
      cartao_debito: 'Carte de Débit',
      debito_conta: 'Prélèvement Automatique',
      boleto: 'Bulletin de Paiement',
      dinheiro: 'Espèces',
      transferencia: 'Virement Bancaire',
    },

    kpiIncome: 'Revenus Totaux',
    kpiIncomeSub: 'Revenus confirmés',
    kpiExpense: 'Dépenses Totales',
    kpiFixedVar: 'Fixes vs Variables',
    kpiBalance: 'Solde Net',
    kpiSavings: 'Épargne',
    kpiBudgetCrown: 'Plafond de Dépenses vs Réel',
    kpiUnderBudget: 'Dans le plafond prévu',
    kpiOverBudget: 'Attention: Plafond dépassé',
    kpiViewDetails: 'Voir détail complet',

    insightsTitle: 'Analyse Intelligente de Consommation',
    insightsSubtitle: 'Résumé automatique basé sur la feuille de calcul (Cliquez pour les détails)',
    highestCostCenter: 'Principal Centre de Coût',
    budgetAlerts: 'Alertes de Plafond',
    estimatedSavings: 'Épargne Estimée',
    totalExpenseShare: 'des dépenses du mois',
    noExceededBudgets: 'Toutes les catégories respectent les budgets',

    tabCategories: 'Dépenses par Catégorie',
    tabEvolution: 'Évolution Mensuelle',
    tabLimits: 'Plafonds & Objectifs',
    tabNature: 'Fixes x Variables',
    expenseBreakdown: 'Détail des Dépenses',
    clickForDetails: 'Cliquez pour voir les détails',
    shareOfTotal: 'du total',

    searchPlaceholder: 'Rechercher par description ou remarques...',
    colDate: 'Date',
    colDescription: 'Description',
    colCategory: 'Catégorie',
    colType: 'Type',
    colNature: 'Nature',
    colAmount: 'Montant',
    colStatus: 'Statut',
    colPaymentMethod: 'Paiement',
    colActions: 'Actions',

    filterCategory: 'Catégorie',
    filterType: 'Type',
    filterNature: 'Nature',
    filterStatus: 'Statut',
    allCategories: 'Toutes les Catégories',

    tableShowingItems: 'Affichage de',
    tablePaidTotal: 'Total Payé',
    tablePendingTotal: 'Total En Attente',
    tableBalanceTotal: 'Solde de la Période',
    markPaid: 'Marquer comme Payé',
    markPending: 'Marquer comme En Attente',
    edit: 'Modifier',
    delete: 'Supprimer',
    noTransactionsFound: 'Aucune transaction trouvée pour les filtres sélectionnés.',

    modalNewTitle: 'Nouvelle Transaction Financière',
    modalEditTitle: 'Modifier la Transaction',
    fieldDescription: 'Description',
    fieldAmount: 'Montant',
    fieldDate: "Date d'Échéance / Exécution",
    fieldType: 'Type de Transaction',
    fieldNature: 'Nature du Coût',
    fieldCategory: 'Catégorie',
    fieldPaymentMethod: 'Moyen de Paiement',
    fieldStatus: 'Statut du Paiement',
    fieldNotes: 'Remarques Complémentaires',
    fieldNotesPlaceholder: 'Informations complémentaires, versements, etc...',
    fieldRecurring: 'Dépense Fixe Récurrente',
    fieldRecurringDesc: 'Répète chaque mois automatiquement',
    btnCancel: 'Annuler',
    btnSave: 'Enregistrer',

    budgetManagerTitle: 'Gestionnaire de Plafonds par Catégorie',
    budgetManagerSubtitle: 'Définissez des limites mensuelles pour chaque catégorie et suivez les alertes',
    configuredCeiling: 'Plafond Total Configuré',
    categoryNameHeader: 'Catégorie',
    natureHeader: 'Nature',
    limitHeader: 'Plafond Mensuel',
    btnClose: 'Fermer',

    catDetailTitle: 'Détail des Transactions',
    catDetailSpent: 'Total Dépensé',
    catDetailCeiling: 'Plafond (Budget)',
    catDetailStatus: 'Statut du Paiement',
    catDetailOverAlert: 'Attention: Les dépenses de cette catégorie ont dépassé le budget de',
    catDetailListTitle: 'Transactions dans la Catégorie',

    loginTitle: 'Accès Restreint à l\'Application',
    loginSubtitle: 'Entrez votre e-mail et mot de passe pour accéder à la gestion financière',
    emailLabel: 'Adresse E-mail',
    passwordLabel: 'Mot de Passe',
    btnLogin: 'Se Connecter',
    btnQuickAdminLogin: 'Connexion Administrateur',
    btnQuickUserLogin: 'Connexion Utilisateur Standard',
    invalidCredentials: 'E-mail ou mot de passe incorrect. Réessayez.',
    logout: 'Se Déconnecter',
    roleAdmin: 'Administrateur',
    roleUser: 'Utilisateur',
    tabFinancial: 'Tableau',
    tabInvestments: 'Investissements',
    tabActivity: 'Activité',
    activityTitle: 'Surveillance de l\'Utilisation',
    activitySubtitle: 'Historique des accès, temps en ligne et actions effectuées par chaque utilisateur',
    totalUsers: 'Total Utilisateurs',
    activeSessions: 'Sessions Enregistrées',
    totalLogs: 'Actions Surveillées',
    avgTimeOnline: 'Temps Moyen En Ligne',
    filterUser: 'Filtrer par Utilisateur',
    allUsersFilter: 'Tous les Utilisateurs',
    colUser: 'Utilisateur',
    colLoginTime: 'Heure de Connexion',
    colLogoutTime: 'Dernière Activité / Déconnexion',
    colDuration: 'Temps En Ligne',
    colAction: 'Action / Recherche Effectuée',
    colCategoryType: 'Type d\'Action',
    statusOnline: 'En Ligne',
    statusOffline: 'Hors Ligne',
    recentActivityTimeline: 'Flux d\'Activité en Temps Réel',
    noActivityLogs: 'Aucune activité enregistrée.',
    quickRegister: 'Créer un Compte',
  },

  es: {
    appTitle: 'Control de Costes del Hogar',
    appSubtitle: 'Hoja de cálculo financiera con categorización y gráficos de consumo automático',
    recordSingular: 'registro',
    recordPlural: 'registros',
    currencyLabel: 'Moneda',
    languageLabel: 'Idioma',
    allMonths: 'Todos los Meses',
    copyRecurring: 'Copiar Recurrentes',
    budgetAndGoals: 'Metas y Límites',
    syncSheet: 'Sincronizar Hoja',
    newTransaction: 'Nuevo Registro',

    months: [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ],
    shortMonths: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],

    typeIncome: 'Ingreso',
    typeExpense: 'Gasto',
    typeAll: 'Todos los Tipos',

    natureFixed: 'Fija',
    natureVariable: 'Variable',
    natureAll: 'Todas las Naturalezas',

    statusPaid: 'Pagado',
    statusPending: 'Pendiente',
    statusAll: 'Todos los Estados',

    paymentMethods: {
      pix: 'PIX / Pago Instantáneo',
      cartao_credito: 'Tarjeta de Crédito',
      cartao_debito: 'Tarjeta de Débito',
      debito_conta: 'Débito Automático',
      boleto: 'Boleto Bancario',
      dinheiro: 'Efectivo',
      transferencia: 'Transferencia Bancaria',
    },

    kpiIncome: 'Ingresos Totales',
    kpiIncomeSub: 'Ingresos confirmados',
    kpiExpense: 'Gastos Totales',
    kpiFixedVar: 'Fijos vs Variables',
    kpiBalance: 'Saldo Neto',
    kpiSavings: 'Ahorro',
    kpiBudgetCrown: 'Límite de Gastos vs Real',
    kpiUnderBudget: 'Dentro del límite previsto',
    kpiOverBudget: 'Atención: Límite superado',
    kpiViewDetails: 'Ver desglose completo',

    insightsTitle: 'Análisis Inteligente de Consumo',
    insightsSubtitle: 'Resumen automático basado en la hoja de costes (Haga clic para detalles)',
    highestCostCenter: 'Mayor Centro de Coste',
    budgetAlerts: 'Alertas de Límite de Gastos',
    estimatedSavings: 'Ahorro Estimado',
    totalExpenseShare: 'de los gastos del mes',
    noExceededBudgets: 'Todas las categorías dentro del límite',

    tabCategories: 'Gastos por Categoría',
    tabEvolution: 'Evolución Mensual',
    tabLimits: 'Límites y Metas',
    tabNature: 'Fijos vs Variables',
    expenseBreakdown: 'Desglose de Gastos',
    clickForDetails: 'Haz clic para ver detalles',
    shareOfTotal: 'del total',

    searchPlaceholder: 'Buscar por descripción o notas...',
    colDate: 'Fecha',
    colDescription: 'Descripción',
    colCategory: 'Categoría',
    colType: 'Tipo',
    colNature: 'Naturaleza',
    colAmount: 'Monto',
    colStatus: 'Estado',
    colPaymentMethod: 'Forma de Pago',
    colActions: 'Acciones',

    filterCategory: 'Categoría',
    filterType: 'Tipo',
    filterNature: 'Naturaleza',
    filterStatus: 'Estado',
    allCategories: 'Todas las Categorías',

    tableShowingItems: 'Mostrando',
    tablePaidTotal: 'Total Pagado',
    tablePendingTotal: 'Total Pendiente',
    tableBalanceTotal: 'Saldo del Periodo',
    markPaid: 'Marcar como Pagado',
    markPending: 'Marcar como Pendiente',
    edit: 'Editar',
    delete: 'Eliminar',
    noTransactionsFound: 'No se encontraron registros para los filtros seleccionados.',

    modalNewTitle: 'Nuevo Registro Financiero',
    modalEditTitle: 'Editar Registro Financiero',
    fieldDescription: 'Descripción',
    fieldAmount: 'Monto',
    fieldDate: 'Fecha de Vencimiento / Ejecución',
    fieldType: 'Tipo de Registro',
    fieldNature: 'Naturaleza del Coste',
    fieldCategory: 'Categoría',
    fieldPaymentMethod: 'Forma de Pago',
    fieldStatus: 'Estado del Pago',
    fieldNotes: 'Notas Adicionales',
    fieldNotesPlaceholder: 'Información complementaria, cuotas, etc...',
    fieldRecurring: 'Gasto Fijo Recurrente',
    fieldRecurringDesc: 'Se repite cada mes automáticamente',
    btnCancel: 'Cancelar',
    btnSave: 'Guardar Registro',

    budgetManagerTitle: 'Gestor de Límites de Gastos por Categoría',
    budgetManagerSubtitle: 'Establezca límites mensuales para cada categoría y siga las alertas en tiempo real',
    configuredCeiling: 'Límite Total Configurado',
    categoryNameHeader: 'Categoría',
    natureHeader: 'Naturaleza',
    limitHeader: 'Límite Mensual',
    btnClose: 'Cerrar',

    catDetailTitle: 'Desglose de Registros',
    catDetailSpent: 'Total Gastado',
    catDetailCeiling: 'Límite (Presupuesto)',
    catDetailStatus: 'Estado del Pago',
    catDetailOverAlert: 'Atención: Los gastos en esta categoría superaron la meta en',
    catDetailListTitle: 'Registros en la Categoría',

    loginTitle: 'Acceso Restringido a la Aplicación',
    loginSubtitle: 'Ingrese su correo electrónico y contraseña para acceder al control financiero',
    emailLabel: 'Correo Electrónico',
    passwordLabel: 'Contraseña',
    btnLogin: 'Iniciar Sesión',
    btnQuickAdminLogin: 'Iniciar como Administrador',
    btnQuickUserLogin: 'Iniciar como Usuario Estándar',
    invalidCredentials: 'Correo o contraseña incorrectos. Intente de nuevo.',
    logout: 'Cerrar Sesión',
    roleAdmin: 'Administrador',
    roleUser: 'Usuario',
    tabFinancial: 'Panel',
    tabInvestments: 'Inversiones',
    tabActivity: 'Actividad',
    activityTitle: 'Monitoreo de Uso de la App',
    activitySubtitle: 'Historial de accesos, tiempo de permanencia online y consultas realizadas por cada usuario',
    totalUsers: 'Total de Usuarios',
    activeSessions: 'Sesiones Registradas',
    totalLogs: 'Acciones Monitoreadas',
    avgTimeOnline: 'Tiempo Promedio Online',
    filterUser: 'Filtrar por Usuario',
    allUsersFilter: 'Todos los Usuarios',
    colUser: 'Usuario',
    colLoginTime: 'Hora de Acceso',
    colLogoutTime: 'Última Actividad / Salida',
    colDuration: 'Tiempo Online',
    colAction: 'Acción / Consulta Realizada',
    colCategoryType: 'Tipo de Acción',
    statusOnline: 'Online Ahora',
    statusOffline: 'Desconectado',
    recentActivityTimeline: 'Flujo de Actividades en Tiempo Real',
    noActivityLogs: 'Aún no hay actividades registradas.',
    quickRegister: 'Crear Nueva Cuenta',
  },
};

