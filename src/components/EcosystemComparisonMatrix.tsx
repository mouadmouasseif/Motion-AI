import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Download,
  ExternalLink,
  Minus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';
import { AvailabilityBadge } from './BrandMark';

interface EcosystemComparisonMatrixProps {
  onSelectApp: (slug: string) => void;
}

type MatrixFilter = 'all' | 'training' | 'race';

interface MatrixSpec {
  slug: string;
  mode: 'training' | 'race';
  typeEn: string;
  typeFr: string;
  metricsEn: string;
  metricsFr: string;
  aiCoach: boolean;
  computerVision: string;
  offlineField: boolean;
  formatRulesEn: string;
  formatRulesFr: string;
}

const MATRIX_SPECS: Record<string, MatrixSpec> = {
  'rowmotion-ai': {
    slug: 'rowmotion-ai',
    mode: 'training',
    typeEn: 'Training & Biomechanics',
    typeFr: 'Entraînement & Biomécanique',
    metricsEn: 'Cadence (spm) · Power (W) · Speed (km/h)',
    metricsFr: 'Cadence (spm) · Puissance (W) · Vitesse (km/h)',
    aiCoach: true,
    computerVision: 'Skeleton & Oar Tracking',
    offlineField: false,
    formatRulesEn: 'Single & Crew · Stroke Cycle',
    formatRulesFr: 'Skiff & Équipage · Cycle de coup',
  },
  'rowmotion-race': {
    slug: 'rowmotion-race',
    mode: 'race',
    typeEn: 'Race Management',
    typeFr: 'Gestion de course',
    metricsEn: '6-Lane Splits · Finish Margins · Heats',
    metricsFr: 'Temps 6 couloirs · Écarts · Séries',
    aiCoach: false,
    computerVision: 'Start / Finish Timing',
    offlineField: true,
    formatRulesEn: '2000m Regatta · Automated Lane Draw',
    formatRulesFr: 'Régate 2000m · Tirage couloirs',
  },
  'basketmotion-ai': {
    slug: 'basketmotion-ai',
    mode: 'training',
    typeEn: 'Training & Shot Analytics',
    typeFr: 'Entraînement & Analyse de tir',
    metricsEn: 'Shot Heatmap · Release Arc · FG%',
    metricsFr: 'Heatmap tirs · Arc de tir · % Réussite',
    aiCoach: true,
    computerVision: 'Pose & Ball Trajectory',
    offlineField: true,
    formatRulesEn: '1v1 / 3v3 / 5v5 & Tournaments',
    formatRulesFr: '1v1 / 3v3 / 5v5 & Tournois',
  },
  'sailmotion-ai': {
    slug: 'sailmotion-ai',
    mode: 'training',
    typeEn: 'Training & Maneuvers',
    typeFr: 'Entraînement & Manœuvres',
    metricsEn: 'Sail Angle (°) · Speed (kts) · Stability (%)',
    metricsFr: 'Angle voile (°) · Vitesse (nds) · Stabilité (%)',
    aiCoach: true,
    computerVision: 'MediaPipe Pose & Rig CV',
    offlineField: false,
    formatRulesEn: 'ILCA Strategy & Wind Conditions',
    formatRulesFr: 'Stratégie ILCA & Vent',
  },
  'sailmotion-race': {
    slug: 'sailmotion-race',
    mode: 'race',
    typeEn: 'Race Management',
    typeFr: 'Gestion de régate',
    metricsEn: 'Course Marks · Flights · Live Standings',
    metricsFr: 'Bouées · Poules · Classement Live',
    aiCoach: false,
    computerVision: 'Course Map Telemetry',
    offlineField: true,
    formatRulesEn: 'World Sailing & ILCA Rules · Draw List',
    formatRulesFr: 'Règles World Sailing & ILCA · Liste',
  },
};

export const EcosystemComparisonMatrix: React.FC<
  EcosystemComparisonMatrixProps
> = ({ onSelectApp }) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const [filter, setFilter] = useState<MatrixFilter>('all');

  const applications = getApplications(language);

  const visibleApps = useMemo(() => {
    if (filter === 'all') return applications;
    return applications.filter((app) => MATRIX_SPECS[app.slug]?.mode === filter);
  }, [applications, filter]);

  const handleExportCsv = () => {
    triggerHaptic('success');
    const headers = [
      'Application',
      'Sport',
      isFr ? 'Catégorie' : 'Category',
      isFr ? 'Métriques clés' : 'Key Telemetry',
      isFr ? 'Plateforme' : 'Platform',
      isFr ? 'Coach IA' : 'AI Coach',
      isFr ? 'Vision / Suivi' : 'Vision / Tracking',
      isFr ? 'Mode hors ligne' : 'Offline Ready',
      isFr ? 'Formats / Règles' : 'Formats / Rules',
      'URL',
    ];
    const rows = visibleApps.map((app) => {
      const spec = MATRIX_SPECS[app.slug];
      return [
        app.name,
        app.sport,
        isFr ? spec.typeFr : spec.typeEn,
        isFr ? spec.metricsFr : spec.metricsEn,
        app.availabilityLabel ?? (isFr ? 'Application web' : 'Web App'),
        spec.aiCoach ? 'Yes' : 'No',
        spec.computerVision,
        spec.offlineField ? 'Yes' : 'No',
        isFr ? spec.formatRulesFr : spec.formatRulesEn,
        app.liveUrl,
      ];
    });
    downloadCsv('motion-ai-ecosystem-comparison.csv', headers, rows);
  };

  return (
    <section
      id="comparison"
      aria-label={isFr ? 'Comparatif des applications' : 'Ecosystem comparison matrix'}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {isFr ? 'Comparatif écosystème' : 'Ecosystem Comparison'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {isFr
                ? 'Choisir la bonne plateforme en un coup d’œil'
                : 'Compare all five platforms side by side'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {isFr
                ? 'Comparez les applications d’entraînement IA et les outils de gestion de course selon la discipline, la télémétrie et le fonctionnement hors ligne.'
                : 'Compare AI training analyzers and race-day management tools across telemetry depth, offline resilience, and sport rulesets.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label={isFr ? 'Filtrer par type' : 'Filter by type'}
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
            >
              {(
                [
                  { id: 'all', label: isFr ? 'Toutes (5)' : 'All (5)' },
                  { id: 'training', label: isFr ? 'Entraînement IA' : 'Training & AI' },
                  { id: 'race', label: isFr ? 'Compétition' : 'Race Ops' },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      triggerHaptic('select');
                      setFilter(tab.id);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                      active
                        ? 'bg-[#8D3CFF] text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium uppercase tracking-wider text-slate-200 hover:text-white rounded-xl border border-white/12 bg-[#0D0E1B] hover:border-[#24D9FF]/50 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
              <span>{isFr ? 'Export CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-white/10 bg-[#0B0C18] text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-5 sticky left-0 z-10 bg-[#0B0C18]">
                    {isFr ? 'Application' : 'Application'}
                  </th>
                  <th className="py-4 px-4">{isFr ? 'Catégorie' : 'Mode'}</th>
                  <th className="py-4 px-4">{isFr ? 'Télémétrie' : 'Key Telemetry'}</th>
                  <th className="py-4 px-4">{isFr ? 'Plateforme' : 'Platform'}</th>
                  <th className="py-4 px-4 text-center">{isFr ? 'Coach IA' : 'AI Coach'}</th>
                  <th className="py-4 px-4 text-center">{isFr ? 'Hors ligne' : 'Offline'}</th>
                  <th className="py-4 px-4">{isFr ? 'Formats / Règles' : 'Formats & Rules'}</th>
                  <th className="py-4 px-5 text-right">{isFr ? 'Accès' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {visibleApps.map((app) => {
                  const spec = MATRIX_SPECS[app.slug];
                  if (!spec) return null;
                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-4 px-5 sticky left-0 z-10 bg-[#0D0E1B]">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: app.accentHex }}
                          />
                          <div>
                            <p className="font-display text-lg font-bold text-white leading-tight">
                              {app.name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {t.apps.sportLabels[app.sport]}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-200 whitespace-nowrap">
                        {isFr ? spec.typeFr : spec.typeEn}
                      </td>
                      <td className="py-4 px-4 text-xs font-mono text-slate-300 max-w-[230px]">
                        {isFr ? spec.metricsFr : spec.metricsEn}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {app.supportsMobileAndWeb && app.availabilityLabel ? (
                          <AvailabilityBadge
                            label={app.availabilityLabel}
                            accentHex={app.accentHex}
                            compact
                          />
                        ) : (
                          <span className="text-xs font-mono text-slate-400">
                            {isFr ? 'Application web' : 'Web App'}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {spec.aiCoach ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#24D9FF]/12 border border-[#24D9FF]/35 text-[#24D9FF]">
                            <Check className="w-3.5 h-3.5" aria-label="Yes" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/5 text-slate-500">
                            <Minus className="w-3.5 h-3.5" aria-label="No" />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {spec.offlineField ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#8D3CFF]/15 border border-[#8D3CFF]/40 text-[#A96BFF]">
                            <Check className="w-3.5 h-3.5" aria-label="Yes" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/5 text-slate-500">
                            <Minus className="w-3.5 h-3.5" aria-label="No" />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-300 max-w-[210px]">
                        {isFr ? spec.formatRulesFr : spec.formatRulesEn}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={app.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => triggerHaptic('tap')}
                            aria-label={`${t.apps.openApp} ${app.name}`}
                            className="inline-flex items-center justify-center p-2 text-slate-300 hover:text-white rounded-lg border border-white/12 hover:border-white/25 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('tap');
                              onSelectApp(app.slug);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white rounded-lg bg-white/[0.06] hover:bg-[#8D3CFF] border border-white/12 transition-colors cursor-pointer"
                          >
                            <span>{isFr ? 'Ouvrir' : 'Details'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
