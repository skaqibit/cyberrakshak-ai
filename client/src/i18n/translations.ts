import type { UiLanguage } from '@cyberrakshak/shared';
import { BN_TRANSLATIONS } from './bn';
import { EN_TRANSLATIONS } from './en';
import { HI_TRANSLATIONS } from './hi';
import type { UiTranslations } from './types';

export type { UiTranslations } from './types';

/**
 * Synchronous UI translation registry indexed by supported UI language code.
 */
export const UI_TRANSLATIONS: Record<UiLanguage, UiTranslations> = {
  en: EN_TRANSLATIONS,
  hi: HI_TRANSLATIONS,
  bn: BN_TRANSLATIONS,
};
