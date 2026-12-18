import { describe, expect, it } from 'vitest';
import {
  buildSessionMarkdownReport,
  interpretGroupComparison,
  interpretRecordedSession,
} from '../reportInterpreter';
import { RecordedTestSession } from '../../types/biosignals';

const calmSession: RecordedTestSession = {
  id: 's-calm',
  ownerId: 'u1',
  ownerName: 'Prof',
  testName: 'Clean UI Flow',
  groupName: 'Group A · Clean',
  participantCode: 'P-01',
  linkedCardId: null,
  notes: 'Smooth baseline',
  startedAt: 1_700_000_000_000,
  endedAt: 1_700_000_060_000,
  durationSec: 60,
  sampleCount: 380,
  dominantEmotion: 'Calm / Flow',
  avgStress: 19,
  peakStress: 31,
  avgCognitiveLoad: 22,
  avgIncongruence: 10,
  avgValence: 0.44,
  avgArousal: -0.25,
  avgHrBpm: 68,
  avgHrvMs: 62,
  avgPerclosPct: 4.1,
  avgScrollThrash: 1,
  avgBackspacePct: 3,
  p95LatencyMs: 0.3,
  modelUsed: 'literature-fusion',
};

const highStressSession: RecordedTestSession = {
  ...calmSession,
  id: 's-stress',
  testName: 'Defect Checkout Form',
  groupName: 'Group B · Defect',
  dominantEmotion: 'Stressed / Anxious',
  avgStress: 78,
  peakStress: 91,
  avgCognitiveLoad: 74,
  avgIncongruence: 52,
  avgValence: -0.52,
  avgArousal: 0.68,
  avgHrBpm: 97,
  avgHrvMs: 22,
  avgPerclosPct: 18.4,
  avgScrollThrash: 14,
  avgBackspacePct: 21,
};

describe('Literature-Backed Scientific Report Interpreter', () => {
  it('classifies low vs high stress sessions and cites peer-reviewed papers in EN, ES, and DE', () => {
    for (const lang of ['en', 'es', 'de'] as const) {
      const low = interpretRecordedSession(calmSession, lang);
      expect(low.riskLevel).toBe('low');
      expect(low.findings.length).toBeGreaterThanOrEqual(4);
      expect(low.qaRecommendations.length).toBeGreaterThanOrEqual(1);

      const high = interpretRecordedSession(highStressSession, lang);
      expect(high.riskLevel).toBe('high');
      // High incongruence (52%) should add cross-modal finding
      expect(high.findings.length).toBe(5);
      expect(high.summary).toContain('Poria et al.');
      expect(high.summary).toContain('Lim, Mountstephens & Teo');
      expect(high.summary).toContain('Freihaut & Göritz');
    }
  });

  it('produces an A/B group comparison narrative and complete Markdown report', () => {
    expect(interpretGroupComparison([calmSession], 'es')).toBeNull();

    const cmp = interpretGroupComparison([calmSession, highStressSession], 'es');
    expect(cmp).not.toBeNull();
    expect(cmp).toContain('+59 pts');
    expect(cmp).toContain('ISO/IEC 25010');

    const md = buildSessionMarkdownReport([calmSession, highStressSession], 'es');
    expect(md).toContain('# Reporte Científico');
    expect(md).toContain('Defect Checkout Form');
    expect(md).toContain('Poria et al.');
    expect(md).toContain('ISO/IEC 25010');
  });
});
