import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode, TRANSLATIONS, Translations, LANGUAGE_OPTIONS, LanguageOption } from './translations';
import { PaymentMethod, TransactionType, NatureType, PaymentStatus } from '../types';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
  tMonth: (monthIndex: number) => string;
  tShortMonth: (monthIndex: number) => string;
  tPaymentMethod: (method: PaymentMethod | string) => string;
  tType: (type: TransactionType | string) => string;
  tNature: (nature: NatureType | string) => string;
  tStatus: (status: PaymentStatus | string) => string;
  availableLanguages: LanguageOption[];
}

const LOCAL_STORAGE_LANG_KEY = 'household_costs_lang_v1';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_LANG_KEY);
    if (saved && (saved in TRANSLATIONS)) {
      return saved as LanguageCode;
    }
    // Default to Português (Brasil)
    return 'pt-BR';
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_LANG_KEY, language);
  }, [language]);

  const setLanguage = (lang: LanguageCode) => {
    if (lang in TRANSLATIONS) {
      setLanguageState(lang);
    }
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS['pt-BR'];

  const tMonth = (monthIndex: number): string => {
    if (monthIndex < 0 || monthIndex > 11) return t.allMonths;
    return t.months[monthIndex] || '';
  };

  const tShortMonth = (monthIndex: number): string => {
    if (monthIndex < 0 || monthIndex > 11) return t.allMonths;
    return t.shortMonths[monthIndex] || '';
  };

  const tPaymentMethod = (method: PaymentMethod | string): string => {
    const key = method as keyof typeof t.paymentMethods;
    return t.paymentMethods[key] || method;
  };

  const tType = (type: TransactionType | string): string => {
    if (type === 'receita') return t.typeIncome;
    if (type === 'despesa') return t.typeExpense;
    return type;
  };

  const tNature = (nature: NatureType | string): string => {
    if (nature === 'fixa') return t.natureFixed;
    if (nature === 'variavel') return t.natureVariable;
    return nature;
  };

  const tStatus = (status: PaymentStatus | string): string => {
    if (status === 'pago') return t.statusPaid;
    if (status === 'pendente') return t.statusPending;
    return status;
  };

  const availableLanguages = Object.values(LANGUAGE_OPTIONS);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        tMonth,
        tShortMonth,
        tPaymentMethod,
        tType,
        tNature,
        tStatus,
        availableLanguages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
