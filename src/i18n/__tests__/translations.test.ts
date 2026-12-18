import { describe, expect, it } from 'vitest';
import { LanguageCode, TRANSLATIONS } from '../translations';
import { EMOTION_LABELS } from '../../types/biosignals';
import { FEATURE_NAMES } from '../../engines/fusionEngine';

describe('Multi-Language i18n Integrity (EN / ES / DE)', () => {
  const langs: LanguageCode[] = ['en', 'es', 'de'];

  it('has identical top-level keys across EN, ES, and DE', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    for (const lang of langs) {
      expect(Object.keys(TRANSLATIONS[lang]).sort()).toEqual(enKeys);
    }
  });

  it('translates all 6 emotions, 26 feature names, 6 tutorial steps, and 4 Kanban columns', () => {
    for (const lang of langs) {
      const bundle = TRANSLATIONS[lang];
      for (const emo of EMOTION_LABELS) {
        expect(bundle.emotions[emo].length).toBeGreaterThan(2);
        expect(bundle.emotionsShort[emo].length).toBeGreaterThan(1);
      }
      expect(bundle.featureNames).toHaveLength(FEATURE_NAMES.length);
      expect(bundle.tourSteps).toHaveLength(6);
      expect(Object.keys(bundle.columns)).toHaveLength(4);
      expect(bundle.archSteps).toHaveLength(4);
    }
  });
});
