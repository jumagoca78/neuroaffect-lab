import { LanguageCode } from '../i18n/translations';
import { RecordedTestSession } from '../types/biosignals';

export interface LiteratureFinding {
  domain: string;
  severity: 'low' | 'moderate' | 'high';
  text: string;
  citation: string;
}

export interface SessionInterpretation {
  riskLevel: 'low' | 'moderate' | 'high';
  headline: string;
  summary: string;
  findings: LiteratureFinding[];
  qaRecommendations: string[];
}

/**
 * Generates an evidence-based affective & Software Quality (ISO/IEC 25010)
 * interpretation grounded in the peer-reviewed papers indexed in NeuroAffect Lab.
 */
export function interpretRecordedSession(
  s: RecordedTestSession,
  lang: LanguageCode = 'es'
): SessionInterpretation {
  const findings: LiteratureFinding[] = [];
  const qaRecommendations: string[] = [];

  const riskLevel: 'low' | 'moderate' | 'high' =
    s.avgStress >= 62 || s.peakStress >= 82
      ? 'high'
      : s.avgStress >= 38 || s.avgCognitiveLoad >= 55
        ? 'moderate'
        : 'low';

  // 1. Russell's Circumplex & Multimodal Fusion (Poria et al., 2017)
  if (lang === 'es') {
    const quadrant =
      s.avgValence >= 0 && s.avgArousal >= 0
        ? 'valencia positiva y alta activación (compromiso/flujo activo)'
        : s.avgValence >= 0 && s.avgArousal < 0
          ? 'valencia positiva y baja activación (calma y control sostenido)'
          : s.avgValence < 0 && s.avgArousal >= 0
            ? 'valencia negativa y alta activación (estrés agudo, tensión o frustración)'
            : 'valencia negativa y baja activación (fatiga, desánimo o baja energía)';

    findings.push({
      domain: 'Fusión Multimodal & Circunplejo',
      severity: riskLevel,
      text: `La sesión "${s.testName}" promedió un estado de ${quadrant} (V=${s.avgValence}, A=${s.avgArousal}), con Estrés Medio de ${s.avgStress}/100 (pico ${s.peakStress}/100) y Carga Cognitiva de ${s.avgCognitiveLoad}/100.`,
      citation: 'Russell (1980); Poria et al., Information Fusion (2017)',
    });
  } else if (lang === 'de') {
    const quadrant =
      s.avgValence >= 0 && s.avgArousal >= 0
        ? 'positive Valenz und hohe Aktivierung (aktives Engagement)'
        : s.avgValence >= 0 && s.avgArousal < 0
          ? 'positive Valenz und niedrige Aktivierung (Ruhe/Flow)'
          : s.avgValence < 0 && s.avgArousal >= 0
            ? 'negative Valenz und hohe Aktivierung (akuter Stress oder Frustration)'
            : 'negative Valenz und niedrige Aktivierung (Müdigkeit oder Erschöpfung)';

    findings.push({
      domain: 'Multimodale Fusion & Circumplex',
      severity: riskLevel,
      text: `Die Sitzung "${s.testName}" zeigte im Mittel ${quadrant} (V=${s.avgValence}, A=${s.avgArousal}), mit Ø Stress ${s.avgStress}/100 (Max ${s.peakStress}/100) und Kognitiver Last ${s.avgCognitiveLoad}/100.`,
      citation: 'Russell (1980); Poria et al., Information Fusion (2017)',
    });
  } else {
    const quadrant =
      s.avgValence >= 0 && s.avgArousal >= 0
        ? 'positive valence and high arousal (engaged flow)'
        : s.avgValence >= 0 && s.avgArousal < 0
          ? 'positive valence and low arousal (calm stability)'
          : s.avgValence < 0 && s.avgArousal >= 0
            ? 'negative valence and high arousal (acute stress or frustration)'
            : 'negative valence and low arousal (fatigue or low mood)';

    findings.push({
      domain: 'Multimodal Fusion & Circumplex',
      severity: riskLevel,
      text: `Session "${s.testName}" averaged ${quadrant} (V=${s.avgValence}, A=${s.avgArousal}), with Mean Stress ${s.avgStress}/100 (peak ${s.peakStress}/100) and Cognitive Load ${s.avgCognitiveLoad}/100.`,
      citation: 'Russell (1980); Poria et al., Information Fusion (2017)',
    });
  }

  // 2. Autonomic Physiology (rPPG HR/HRV) & Facial Tension
  if (s.avgHrBpm > 0 && s.avgHrvMs > 0) {
    const highSympathetic = s.avgHrBpm >= 88 || s.avgHrvMs <= 30;
    const sev: 'low' | 'moderate' | 'high' = highSympathetic
      ? 'high'
      : s.avgHrvMs <= 45
        ? 'moderate'
        : 'low';

    if (lang === 'es') {
      findings.push({
        domain: 'Fisiología Autonómica (rPPG) & Microexpresiones',
        severity: sev,
        text: highSympathetic
          ? `Frecuencia cardíaca elevada (${s.avgHrBpm} BPM) acompañada de HRV RMSSD reducida (${s.avgHrvMs} ms), patrón consistente con activación simpática bajo estrés agudo y tensión facial microexpresiva.`
          : `Pulso (${s.avgHrBpm} BPM) y variabilidad HRV RMSSD (${s.avgHrvMs} ms) dentro de rango regulado, indicando equilibrio parasimpático durante la tarea.`,
        citation: 'Li et al., IEEE Trans. Affective Computing (2022)',
      });
    } else if (lang === 'de') {
      findings.push({
        domain: 'Autonome Physiologie (rPPG) & Mimik',
        severity: sev,
        text: highSympathetic
          ? `Erhöhte Herzfrequenz (${s.avgHrBpm} BPM) bei niedriger HRV RMSSD (${s.avgHrvMs} ms) deutet auf sympathische Stressaktivierung und mimische Anspannung hin.`
          : `Herzfrequenz (${s.avgHrBpm} BPM) und HRV RMSSD (${s.avgHrvMs} ms) liegen im ausgeglichenen parasympathischen Bereich.`,
        citation: 'Li et al., IEEE Trans. Affective Computing (2022)',
      });
    } else {
      findings.push({
        domain: 'Autonomic Physiology (rPPG) & Facial Tension',
        severity: sev,
        text: highSympathetic
          ? `Elevated heart rate (${s.avgHrBpm} BPM) paired with suppressed HRV RMSSD (${s.avgHrvMs} ms) aligns with sympathetic stress activation and facial tension.`
          : `Heart rate (${s.avgHrBpm} BPM) and HRV RMSSD (${s.avgHrvMs} ms) remained within a well-regulated parasympathetic range.`,
        citation: 'Li et al., IEEE Trans. Affective Computing (2022)',
      });
    }
  }

  // 3. Eye Gaze & Fatigue (PERCLOS) — Lim et al. (Sensors 2020)
  const highFatigue = s.avgPerclosPct >= 15;
  if (lang === 'es') {
    findings.push({
      domain: 'Dinámica Ocular & Fatiga (PERCLOS)',
      severity: highFatigue ? 'high' : s.avgPerclosPct >= 9 ? 'moderate' : 'low',
      text: highFatigue
        ? `PERCLOS elevado (${s.avgPerclosPct}%), indicador clásico de fatiga visual o somnolencia durante la interacción; la literatura recomienda pausas o reducir densidad visual.`
        : `PERCLOS controlado (${s.avgPerclosPct}%), sin señales críticas de somnolencia o fatiga ocular sostenida.`,
      citation: 'Lim, Mountstephens & Teo, Sensors (2020)',
    });
  } else if (lang === 'de') {
    findings.push({
      domain: 'Blickdynamik & Ermüdung (PERCLOS)',
      severity: highFatigue ? 'high' : s.avgPerclosPct >= 9 ? 'moderate' : 'low',
      text: highFatigue
        ? `Erhöhter PERCLOS-Wert (${s.avgPerclosPct}%) weist auf deutliche visuelle Ermüdung oder Schläfrigkeit während der Aufgabe hin.`
        : `Stabiler PERCLOS-Wert (${s.avgPerclosPct}%) ohne kritische Ermüdungsanzeichen.`,
      citation: 'Lim, Mountstephens & Teo, Sensors (2020)',
    });
  } else {
    findings.push({
      domain: 'Ocular Dynamics & Fatigue (PERCLOS)',
      severity: highFatigue ? 'high' : s.avgPerclosPct >= 9 ? 'moderate' : 'low',
      text: highFatigue
        ? `Elevated PERCLOS (${s.avgPerclosPct}%) indicates ocular fatigue or drowsiness; eye-tracking literature links sustained eyelid closure to vigilance drops.`
        : `Healthy PERCLOS (${s.avgPerclosPct}%) with no critical signs of sustained ocular fatigue.`,
      citation: 'Lim, Mountstephens & Teo, Sensors (2020)',
    });
  }

  // 4. Keyboard & Mouse Interaction Friction (Epp 2011; Hernandez 2014; Sun 2014; Pepa 2021; Freihaut & Göritz 2021)
  const highInputFriction = s.avgBackspacePct >= 12 || s.avgScrollThrash >= 8;
  if (lang === 'es') {
    findings.push({
      domain: 'Dinámica de Teclado y Ratón (Fricción HCI)',
      severity: highInputFriction ? 'high' : s.avgBackspacePct >= 7 || s.avgScrollThrash >= 4 ? 'moderate' : 'low',
      text: highInputFriction
        ? `Fricción periférica notable: tasa de retroceso/error de ${s.avgBackspacePct}% y ${s.avgScrollThrash} reversiones/min de scroll frenético. Los estudios de dinámica de teclado y MouStress asocian este patrón a confusión de interfaz, nerviosismo y frustración operativa.`
        : `Interacción motora fluida (${s.avgBackspacePct}% errores de tecleo, ${s.avgScrollThrash} reversiones/min de scroll), consistente con baja fricción de usabilidad. (Nota: Freihaut & Göritz 2021 recomiendan interpretar el ratón siempre junto con el resto de modalidades).`,
      citation: 'Epp et al. (CHI 2011); Sun et al. (CHI 2014); Pepa et al. (IEEE TCE 2021); Freihaut & Göritz (IJHCS 2021)',
    });
  } else if (lang === 'de') {
    findings.push({
      domain: 'Tastatur- & Mausdynamik (HCI-Reibung)',
      severity: highInputFriction ? 'high' : s.avgBackspacePct >= 7 || s.avgScrollThrash >= 4 ? 'moderate' : 'low',
      text: highInputFriction
        ? `Deutliche Interaktionsreibung: ${s.avgBackspacePct}% Backspace-Fehlerrate und ${s.avgScrollThrash}/min Scroll-Hektik. Die Literatur verbindet dieses Muster mit UI-Verwirrung, Nervosität und Frustration.`
        : `Flüssige Eingabemotorik (${s.avgBackspacePct}% Tippfehler, ${s.avgScrollThrash}/min Scroll-Wechsel) spricht für geringe Usability-Reibung (laut Freihaut & Göritz 2021 stets multimodal auszuwerten).`,
      citation: 'Epp et al. (CHI 2011); Sun et al. (CHI 2014); Pepa et al. (IEEE TCE 2021); Freihaut & Göritz (IJHCS 2021)',
    });
  } else {
    findings.push({
      domain: 'Keyboard & Mouse Kinematics (HCI Friction)',
      severity: highInputFriction ? 'high' : s.avgBackspacePct >= 7 || s.avgScrollThrash >= 4 ? 'moderate' : 'low',
      text: highInputFriction
        ? `Elevated peripheral friction: ${s.avgBackspacePct}% backspace error rate and ${s.avgScrollThrash}/min scroll thrashing. Keystroke and MouStress studies associate this signature with UI confusion, nervousness, and task frustration.`
        : `Smooth motor interaction (${s.avgBackspacePct}% backspace rate, ${s.avgScrollThrash}/min scroll thrash), consistent with low usability friction (per Freihaut & Göritz 2021, always interpret mouse features alongside multimodal channels).`,
      citation: 'Epp et al. (CHI 2011); Sun et al. (CHI 2014); Pepa et al. (IEEE TCE 2021); Freihaut & Göritz (IJHCS 2021)',
    });
  }

  // 5. Cross-Modal Incongruence
  if (s.avgIncongruence >= 35) {
    if (lang === 'es') {
      findings.push({
        domain: 'Incongruencia Cross-Modal',
        severity: s.avgIncongruence >= 50 ? 'high' : 'moderate',
        text: `Incongruencia elevada (${s.avgIncongruence}%) entre canales: sugiere posible emoción enmascarada (p. ej. rostro neutro/sonriente con alta tensión motora) o ruido ambiental en algún sensor.`,
        citation: 'Poria et al., Information Fusion (2017)',
      });
    } else if (lang === 'de') {
      findings.push({
        domain: 'Cross-Modale Inkongruenz',
        severity: s.avgIncongruence >= 50 ? 'high' : 'moderate',
        text: `Erhöhte Inkongruenz (${s.avgIncongruence}%) zwischen Sensoren weist auf maskierten Stress oder Sensorrauschen hin.`,
        citation: 'Poria et al., Information Fusion (2017)',
      });
    } else {
      findings.push({
        domain: 'Cross-Modal Incongruence',
        severity: s.avgIncongruence >= 50 ? 'high' : 'moderate',
        text: `Elevated inter-modality disagreement (${s.avgIncongruence}%) suggests either masked affect (e.g., composed face while motor inputs spike) or localized sensor noise.`,
        citation: 'Poria et al., Information Fusion (2017)',
      });
    }
  }

  // QA Recommendations (ISO/IEC 25010)
  if (lang === 'es') {
    if (riskLevel === 'high') {
      qaRecommendations.push(
        'Usabilidad (ISO/IEC 25010): Auditar mensajes de error, validaciones de formulario y flujos donde ocurrió el pico de estrés (' +
          s.peakStress +
          '/100).'
      );
    }
    if (s.avgScrollThrash >= 8) {
      qaRecommendations.push(
        'Arquitectura de Información: El scroll frenético sugiere dificultad para ubicar controles o retroalimentación visual.'
      );
    }
    if (s.avgBackspacePct >= 12) {
      qaRecommendations.push(
        'Prevención de Errores: Simplificar campos de entrada, máscaras y validación en tiempo real para reducir correcciones.'
      );
    }
    if (highFatigue) {
      qaRecommendations.push(
        'Ergonomía Cognitiva: Dividir tareas extensas en pasos más cortos para mitigar fatiga visual (PERCLOS).'
      );
    }
    if (qaRecommendations.length === 0) {
      qaRecommendations.push(
        'Calidad Afectiva Satisfactoria: Mantener esta versión como línea base de referencia para pruebas A/B futuras y verificar calibración personal.'
      );
    }
  } else if (lang === 'de') {
    if (riskLevel === 'high') {
      qaRecommendations.push(
        `Benutzbarkeit (ISO/IEC 25010): Fehlermeldungen und Formularflüsse rund um den Stress-Peak (${s.peakStress}/100) prüfen.`
      );
    }
    if (s.avgScrollThrash >= 8) {
      qaRecommendations.push(
        'Informationsarchitektur: Hohe Scroll-Hektik deutet auf schwer auffindbare UI-Elemente hin.'
      );
    }
    if (s.avgBackspacePct >= 12) {
      qaRecommendations.push(
        'Fehlerprävention: Eingabefelder und Live-Validierung vereinfachen, um Korrekturen zu reduzieren.'
      );
    }
    if (qaRecommendations.length === 0) {
      qaRecommendations.push(
        'Gute affektive Qualität: Als Referenz-Basislinie für zukünftige A/B-Usability-Tests beibehalten.'
      );
    }
  } else {
    if (riskLevel === 'high') {
      qaRecommendations.push(
        `Usability (ISO/IEC 25010): Audit error messages, form validation, and interaction steps around the ${s.peakStress}/100 stress peak.`
      );
    }
    if (s.avgScrollThrash >= 8) {
      qaRecommendations.push(
        'Information Architecture: Elevated scroll thrashing points to navigation friction or hard-to-locate feedback.'
      );
    }
    if (s.avgBackspacePct >= 12) {
      qaRecommendations.push(
        'Error Prevention: Simplify input constraints and provide inline validation to lower keystroke corrections.'
      );
    }
    if (highFatigue) {
      qaRecommendations.push(
        'Cognitive Ergonomics: Break long workflows into shorter steps to reduce ocular fatigue (PERCLOS).'
      );
    }
    if (qaRecommendations.length === 0) {
      qaRecommendations.push(
        'Strong Affective Quality: Use this build as a baseline reference for future A/B regressions and individual calibration.'
      );
    }
  }

  const headline =
    lang === 'es'
      ? riskLevel === 'high'
        ? 'Alto Estrés / Fricción Afectiva Detectada'
        : riskLevel === 'moderate'
          ? 'Carga Cognitiva Moderada con Alertas Puntuales'
          : 'Experiencia Fluida y Baja Carga Afectiva'
      : lang === 'de'
        ? riskLevel === 'high'
          ? 'Hoher Stress / Deutliche Interaktionsreibung'
          : riskLevel === 'moderate'
            ? 'Moderate Kognitive Last mit Einzelhinweisen'
            : 'Flüssiges Nutzungserlebnis bei geringer Last'
        : riskLevel === 'high'
          ? 'High Stress / Significant Affective Friction Detected'
          : riskLevel === 'moderate'
            ? 'Moderate Cognitive Load with Localized Friction'
            : 'Smooth Flow & Low Affective Load';

  const summary =
    findings.map((f) => `${f.domain}: ${f.text} [${f.citation}]`).join(' | ');

  return {
    riskLevel,
    headline,
    summary,
    findings,
    qaRecommendations,
  };
}

/**
 * Generates an A/B scientific comparison narrative when 2+ groups are present.
 */
export function interpretGroupComparison(
  sessions: RecordedTestSession[],
  lang: LanguageCode = 'es'
): string | null {
  const byGroup = new Map<string, RecordedTestSession[]>();
  for (const s of sessions) {
    const arr = byGroup.get(s.groupName) ?? [];
    arr.push(s);
    byGroup.set(s.groupName, arr);
  }
  if (byGroup.size < 2) return null;

  const stats = Array.from(byGroup.entries()).map(([name, list]) => {
    const n = list.length;
    return {
      name,
      n,
      avgStress: Math.round(list.reduce((a, s) => a + s.avgStress, 0) / n),
      avgLoad: Math.round(list.reduce((a, s) => a + s.avgCognitiveLoad, 0) / n),
      avgErr: Math.round(list.reduce((a, s) => a + s.avgBackspacePct, 0) / n),
      avgScroll: Math.round(list.reduce((a, s) => a + s.avgScrollThrash, 0) / n),
    };
  });

  stats.sort((a, b) => a.avgStress - b.avgStress);
  const best = stats[0];
  const worst = stats[stats.length - 1];
  const deltaStress = worst.avgStress - best.avgStress;
  const deltaLoad = worst.avgLoad - best.avgLoad;

  if (lang === 'es') {
    return `Comparativa A/B (${stats.length} grupos): "${worst.name}" registró +${deltaStress} pts más de Estrés Medio (${worst.avgStress} vs ${best.avgStress}) y ${deltaLoad >= 0 ? '+' : ''}${deltaLoad} pts en Carga Cognitiva respecto a "${best.name}" (errores teclado ${worst.avgErr}% vs ${best.avgErr}%; scroll frenético ${worst.avgScroll}/m vs ${best.avgScroll}/m). De acuerdo con Poria et al. (2017), Epp et al. (CHI 2011) y Sun et al. (CHI 2014), una divergencia ≥ 20 pts entre condiciones respalda evidencia empírica de fricción de usabilidad (ISO/IEC 25010); valide con prueba t pareada o Wilcoxon si n ≥ 10 (Freihaut & Göritz, 2021).`;
  }
  if (lang === 'de') {
    return `A/B-Gruppenvergleich (${stats.length} Gruppen): "${worst.name}" zeigte +${deltaStress} Pkt. höheren Ø Stress (${worst.avgStress} vs ${best.avgStress}) und ${deltaLoad >= 0 ? '+' : ''}${deltaLoad} Pkt. Kognitive Last gegenüber "${best.name}". Laut Poria et al. (2017), Epp et al. (CHI 2011) und Sun et al. (CHI 2014) deutet eine Differenz ≥ 20 Pkt. auf empirische Usability-Reibung (ISO/IEC 25010) hin; bei n ≥ 10 statistisch prüfen (Freihaut & Göritz, 2021).`;
  }
  return `A/B Group Comparison (${stats.length} groups): "${worst.name}" recorded +${deltaStress} pts higher Mean Stress (${worst.avgStress} vs ${best.avgStress}) and ${deltaLoad >= 0 ? '+' : ''}${deltaLoad} pts Cognitive Load compared to "${best.name}" (backspace ${worst.avgErr}% vs ${best.avgErr}%; scroll thrashing ${worst.avgScroll}/m vs ${best.avgScroll}/m). Per Poria et al. (2017), Epp et al. (CHI 2011), and Sun et al. (CHI 2014), a ≥ 20-point multimodal gap indicates measurable ISO/IEC 25010 usability friction; validate with paired t-test/Wilcoxon at larger n (Freihaut & Göritz, 2021).`;
}

/**
 * Generates a downloadable Markdown scientific report (.md) with A/B comparison,
 * per-session literature interpretations, citations, and ISO/IEC 25010 QA recommendations.
 */
export function buildSessionMarkdownReport(
  sessions: RecordedTestSession[],
  lang: LanguageCode = 'es'
): string {
  const title =
    lang === 'es'
      ? '# Reporte Científico de Pruebas Afectivas — NeuroAffect Lab'
      : lang === 'de'
        ? '# Wissenschaftlicher Affekt- & QA-Prüfbericht — NeuroAffect Lab'
        : '# Scientific Affective & Software Quality Report — NeuroAffect Lab';

  const lines: string[] = [
    title,
    '',
    `- **Generated:** ${new Date().toISOString()}`,
    `- **Sessions Included:** ${sessions.length}`,
    '',
  ];

  const comparison = interpretGroupComparison(sessions, lang);
  if (comparison) {
    lines.push(
      lang === 'es'
        ? '## 1. Interpretación Comparativa por Grupo (A/B)'
        : lang === 'de'
          ? '## 1. A/B-Gruppenvergleich (Literaturbasiert)'
          : '## 1. Literature-Backed A/B Group Comparison',
      '',
      `> ${comparison}`,
      ''
    );
  }

  lines.push(
    lang === 'es'
      ? '## 2. Resumen Cuantitativo de Sesiones'
      : lang === 'de'
        ? '## 2. Quantitative Sitzungsübersicht'
        : '## 2. Quantitative Session Summary',
    '',
    '| Group | Test Name | Participant | Duration | Dominant Emotion | Avg/Peak Stress | Avg Load | HR / HRV | PERCLOS | Err % | Scroll/m |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |'
  );

  for (const s of sessions) {
    lines.push(
      `| ${s.groupName} | ${s.testName} | ${s.participantCode} | ${s.durationSec}s | ${s.dominantEmotion} | ${s.avgStress}/${s.peakStress} | ${s.avgCognitiveLoad} | ${s.avgHrBpm} bpm / ${s.avgHrvMs} ms | ${s.avgPerclosPct}% | ${s.avgBackspacePct}% | ${s.avgScrollThrash} |`
    );
  }

  lines.push(
    '',
    lang === 'es'
      ? '## 3. Interpretación Basada en la Literatura por Sesión'
      : lang === 'de'
        ? '## 3. Literaturbasierte Auswertung pro Sitzung'
        : '## 3. Per-Session Literature-Backed Interpretation',
    ''
  );

  for (const s of sessions) {
    const interp = interpretRecordedSession(s, lang);
    lines.push(`### ${s.testName} (${s.groupName} · ${s.participantCode})`);
    lines.push(`**${interp.headline}** *(Risk: ${interp.riskLevel.toUpperCase()})*`);
    if (s.notes) lines.push(`- **Evaluator Notes:** ${s.notes}`);
    lines.push('');
    for (const f of interp.findings) {
      lines.push(`- **${f.domain}** *(${f.severity})*: ${f.text} — *Ref: ${f.citation}*`);
    }
    lines.push('');
    lines.push(
      lang === 'es'
        ? '**Recomendaciones QA (ISO/IEC 25010):**'
        : lang === 'de'
          ? '**QA-Empfehlungen (ISO/IEC 25010):**'
          : '**QA Recommendations (ISO/IEC 25010):**'
    );
    for (const rec of interp.qaRecommendations) {
      lines.push(`- ${rec}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
