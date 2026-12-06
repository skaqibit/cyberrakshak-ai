import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { UiLanguage } from '@cyberrakshak/shared';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  LanguageContext,
  type LanguageContextValue,
} from './languageStore';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<UiLanguage>('en');

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: UI_TRANSLATIONS[language],
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
