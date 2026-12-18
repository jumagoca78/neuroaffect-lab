import React, { useState } from 'react';
import { BookOpen, Cpu, ExternalLink, Layers } from 'lucide-react';
import { RESEARCH_PAPERS, WEB_ML_LIBRARIES } from '../data/researchData';
import { ResearchPaper } from '../types/biosignals';
import { useI18n } from '../i18n/LanguageContext';

const MODALITIES: Array<'All' | ResearchPaper['modality']> = [
  'All',
  'Eye Gaze',
  'Micro-Expressions',
  'Voice / SER',
  'Keyboard',
  'Mouse',
  'Multimodal Fusion',
];

export const ResearchTab: React.FC = () => {
  const [filter, setFilter] = useState<'All' | ResearchPaper['modality']>('All');
  const { t } = useI18n();

  const visiblePapers =
    filter === 'All'
      ? RESEARCH_PAPERS
      : RESEARCH_PAPERS.filter((p) => p.modality === filter);

  return (
    <div className="research-layout">
      <section className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-cyan">{t.researchEvidenceTag}</span>
            <h2>
              <BookOpen size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              {t.researchPapersTitle}
            </h2>
          </div>
        </div>

        <div className="filter-pills">
          {MODALITIES.map((m) => (
            <button
              key={m}
              className={`seg-btn ${filter === m ? 'active' : ''}`}
              onClick={() => setFilter(m)}
            >
              {t.researchModalities[m]}
            </button>
          ))}
        </div>

        <div className="papers-grid">
          {visiblePapers.map((paper) => (
            <article key={paper.id} className="paper-card">
              <div className="paper-top">
                <span className="paper-modality">{t.researchModalities[paper.modality]}</span>
                <span className="paper-year">{paper.year}</span>
              </div>
              <h3>{paper.title}</h3>
              <p className="paper-authors">
                {paper.authors} · <em>{paper.venue}</em>
              </p>
              <p className="paper-findings">{paper.keyFindings}</p>

              <div className="paper-tags-block">
                <span className="tag-heading">{t.algorithmsHeading}</span>
                <div className="chip-row">
                  {paper.algorithms.map((alg) => (
                    <span key={alg} className="chip chip-alg">
                      {alg}
                    </span>
                  ))}
                </div>
              </div>

              <div className="paper-tags-block">
                <span className="tag-heading">{t.featuresHeading}</span>
                <div className="chip-row">
                  {paper.featuresUsed.map((feat) => (
                    <span key={feat} className="chip chip-feat">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={paper.doiOrUrl}
                target="_blank"
                rel="noreferrer"
                className="paper-link"
              >
                {t.doiReference} <ExternalLink size={12} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-emerald">{t.webStackTag}</span>
            <h2>
              <Cpu size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              {t.webStackTitle}
            </h2>
          </div>
        </div>

        <div className="table-scroll">
          <table className="lib-table">
            <thead>
              <tr>
                <th>{t.tblLibrary}</th>
                <th>{t.tblModalities}</th>
                <th>{t.tblRuntime}</th>
                <th>{t.tblModels}</th>
                <th>{t.tblLatency}</th>
                <th>{t.tblStrengths}</th>
              </tr>
            </thead>
            <tbody>
              {WEB_ML_LIBRARIES.map((lib) => (
                <tr key={lib.name}>
                  <td>
                    <strong>{lib.name}</strong>
                    <div className="pkg-code">{lib.npmPackage}</div>
                  </td>
                  <td>
                    {lib.modalities.map((m) => (
                      <span key={m} className="chip chip-alg" style={{ marginBottom: 4, display: 'inline-block', marginRight: 4 }}>
                        {m}
                      </span>
                    ))}
                  </td>
                  <td>{lib.runtime}</td>
                  <td>{lib.modelsSupported}</td>
                  <td className="mono-cell">{lib.latencyProfile}</td>
                  <td>
                    <div>{lib.bestFor}</div>
                    <div className="limitation-note">
                      {t.limitPrefix} {lib.limitations}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-title-row">
          <div>
            <span className="modality-tag tag-violet">{t.archTag}</span>
            <h2>
              <Layers size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
              {t.archTitle}
            </h2>
          </div>
        </div>

        <div className="arch-steps">
          {t.archSteps.map((step) => (
            <div key={step.num} className="arch-step">
              <span className="step-num">{step.num}</span>
              <h4>{step.title}</h4>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
