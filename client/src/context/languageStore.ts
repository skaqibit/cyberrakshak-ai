import { createContext, useContext } from 'react';
import type { UiLanguage } from '@cyberrakshak/shared';
import { UI_TRANSLATIONS, type UiTranslations } from '../i18n/translations';

export interface LanguageContextValue {
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: UiTranslations;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: UI_TRANSLATIONS.en,
});

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
