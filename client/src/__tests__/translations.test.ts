import { describe, expect, it } from 'vitest';
import { UI_LANGUAGES } from '@cyberrakshak/shared';
import { UI_TRANSLATIONS } from '../i18n/translations';

function collectNonEmptyLeafStrings(obj: unknown, path = ''): string[] {
  if (typeof obj === 'string') {
    expect(obj.trim().length, `Expected non-empty string at ${path}`).toBeGreaterThan(0);
    return [path];
  }
  if (typeof obj === 'function') {
    return [path];
  }
  if (obj !== null && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([key, value]) =>
      collectNonEmptyLeafStrings(value, path ? `${path}.${key}` : key)
    );
  }
  return [];
}

describe('UI_TRANSLATIONS compatibility and parity', () => {
  it('exposes identical leaf keys and non-empty strings across en, hi, and bn', () => {
    const enKeys = collectNonEmptyLeafStrings(UI_TRANSLATIONS.en).sort();

    for (const lang of UI_LANGUAGES) {
      const bundle = UI_TRANSLATIONS[lang.code];
      expect(bundle).toBeDefined();
      const keys = collectNonEmptyLeafStrings(bundle).sort();
      expect(keys).toEqual(enKeys);
    }

    expect(UI_TRANSLATIONS.hi.header.tagline).toMatch(/[\u0900-\u097F]/);
    expect(UI_TRANSLATIONS.bn.header.tagline).toMatch(/[\u0980-\u09FF]/);
  });
});
