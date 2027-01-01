import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowLeftRight,
  Compass,
  Download,
  Filter,
  Gauge,
  Plus,
  X,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BIOMECH_AXIS_META,
  BiomechMetricKey,
  CLUB_COMPARE_PRESETS,
  PARTNER_CLUB_TELEMETRY,
  PartnerClubTelemetry,
} from '../data/partnerClubs';
import { useLanguage } from '../i18n/LanguageContext';
import { logAnalyticsEvent } from '../lib/firebase';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';

interface PartnerClubComparePanelProps {
  onFilterBySport?: (sport: 'rowing' | 'basketball' | 'sailing') => void;
  onSearchQuery?: (query: string) => void;
}

type RadarLens = 'biomechanics' | 'overall';
type DomainMode = 'zoom' | 'full';

interface RadarDatum {
  key: string;
  label: string;
  fullLabel: string;
  description: string;
  category: 'power' | 'velocity' | 'general';
  left: number;
  right: number;
  third: number;
  leftRaw?: string;
  rightRaw?: string;
  thirdRaw?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: RadarDatum }>;
  leftClub: PartnerClubTelemetry;
  rightClub: PartnerClubTelemetry;
  thirdClub: PartnerClubTelemetry | null;
  showLeft: boolean;
  showRight: boolean;
  showThird: boolean;
  isFr: boolean;
}

const RadarBiomechTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  leftClub,
  rightClub,
  thirdClub,
  showLeft,
  showRight,
  showThird,
  isFr,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  const entries: Array<{
    club: PartnerClubTelemetry;
    score: number;
    raw?: string;
    color: string;
  }> = [];

  if (showLeft) {
    entries.push({ club: leftClub, score: datum.left, raw: datum.leftRaw, color: '#24D9FF' });
  }
  if (showRight) {
    entries.push({ club: rightClub, score: datum.right, raw: datum.rightRaw, color: '#FF6B1A' });
  }
  if (showThird && thirdClub) {
    entries.push({ club: thirdClub, score: datum.third, raw: datum.thirdRaw, color: '#A96BFF' });
  }

  const diff = datum.left - datum.right;

  return (
    <div className="rounded-xl border border-white/15 bg-[#090A14]/95 backdrop-blur-md px-3.5 py-3 shadow-2xl min-w-[230px]">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
        <p className="text-xs font-semibold text-white">{datum.fullLabel}</p>
        {datum.category !== 'general' && (
          <span
            className={`text-[10px] font-mono uppercase tracking-wider ${
              datum.category === 'power' ? 'text-[#FF6B1A]' : 'text-[#24D9FF]'
            }`}
          >
            {datum.category === 'power' ? (isFr ? 'Puissance' : 'Power') : isFr ? 'Vitesse' : 'Velocity'}
          </span>
        )}
      </div>

      <div className="space-y-2">
        {entries.map((item) => (
          <div key={item.club.id} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-200 truncate">
                  {item.club.shortName}
                </span>
              </div>
              {item.raw && (
                <p className="text-[11px] font-mono text-slate-400 pl-3.5 mt-0.5">{item.raw}</p>
              )}
            </div>
            <span
              className="font-mono text-xs font-bold tabular-nums shrink-0"
              style={{ color: item.color }}
            >
              {item.score}
            </span>
          </div>
        ))}
      </div>

      {showLeft && showRight && (
        <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400">{isFr ? 'Écart A vs B' : 'Edge A vs B'}</span>
          <span
            className={
              diff > 0 ? 'text-[#24D9FF]' : diff < 0 ? 'text-[#FF6B1A]' : 'text-slate-400'
            }
          >
            {diff > 0
              ? `${leftClub.shortName} +${diff}`
              : diff < 0
              ? `${rightClub.shortName} +${Math.abs(diff)}`
              : isFr
              ? 'Égalité'
              : 'Even'}
          </span>
        </div>
      )}
    </div>
  );
};

interface PulsingRadarDotProps {
  cx?: number;
  cy?: number;
  payload?: RadarDatum;
  color: string;
  focusedAxisKey: string;
  delayMs: number;
  reducedMotion: boolean;
  onFocusAxis: (key: string) => void;
}

const PulsingRadarDot: React.FC<PulsingRadarDotProps> = ({
  cx,
  cy,
  payload,
  color,
  focusedAxisKey,
  delayMs,
  reducedMotion,
  onFocusAxis,
}) => {
  if (typeof cx !== 'number' || typeof cy !== 'number') return null;
  const isFocused = Boolean(payload?.key && payload.key === focusedAxisKey);

  return (
    <g
      style={{ cursor: 'pointer' }}
      onClick={() => {
        if (payload?.key) {
          triggerHaptic('soft');
          onFocusAxis(payload.key);
        }
      }}
    >
      {!reducedMotion && (
        <circle
          cx={cx}
          cy={cy}
          r={isFocused ? 6.5 : 4.5}
          fill="none"
          stroke={color}
          strokeWidth={isFocused ? 1.8 : 1.2}
          className={isFocused ? 'radar-vertex-pulse-focused' : 'radar-vertex-pulse'}
          style={{ animationDelay: `${delayMs}ms` }}
        />
      )}
      {isFocused && (
        <circle cx={cx} cy={cy} r={8.5} fill={color} fillOpacity={0.18} />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={isFocused ? 4.8 : 3.4}
        fill={color}
        stroke="#070710"
        strokeWidth={isFocused ? 2 : 1.2}
      />
    </g>
  );
};

const ClubBadge: React.FC<{ club: PartnerClubTelemetry }> = ({ club }) => {
  const [failed, setFailed] = useState(false);

  if (!club.logoSrc || failed) {
    return (
      <div className="w-12 h-12 rounded-xl border border-white/15 bg-[#070710] flex items-center justify-center shrink-0">
        <Compass className="w-5 h-5 text-[#24D9FF]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
      <img
        src={club.logoSrc}
        alt={`${club.name} crest`}
        width={48}
        height={48}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
};

const avgScores = (club: PartnerClubTelemetry, keys: BiomechMetricKey[]) => {
  const total = keys.reduce((sum, key) => sum + club.biomechanics[key].score, 0);
  return Number((total / keys.length).toFixed(1));
};

const POWER_KEYS: BiomechMetricKey[] = ['peakPower', 'rateOfForce', 'propulsiveImpulse'];
const VELOCITY_KEYS: BiomechMetricKey[] = ['explosiveVelocity', 'releaseVelocity', 'powerEndurance'];

export const PartnerClubComparePanel: React.FC<PartnerClubComparePanelProps> = ({
  onFilterBySport,
  onSearchQuery,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const prefersReduced = Boolean(useReducedMotion());

  // Default to the requested basketball rivalry: AS Salé Men vs FUS Men
  const [leftId, setLeftId] = useState<string>('as-sale-men');
  const [rightId, setRightId] = useState<string>('fus-men');
  const [thirdId, setThirdId] = useState<string | null>(null);

  const [lens, setLens] = useState<RadarLens>('biomechanics');
  const [domainMode, setDomainMode] = useState<DomainMode>('zoom');
  const [focusedAxisKey, setFocusedAxisKey] = useState<string>('peakPower');

  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showThird, setShowThird] = useState(true);

  const radarAnimKey = `${leftId}-${rightId}-${thirdId ?? 'none'}-${lens}-${domainMode}`;
  const isFirstRender = useRef(true);
  const [comparePulseToken, setComparePulseToken] = useState(0);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (prefersReduced) return;
    setComparePulseToken((prev) => prev + 1);
  }, [radarAnimKey, prefersReduced]);

  const leftClub = useMemo(
    () => PARTNER_CLUB_TELEMETRY.find((c) => c.id === leftId) ?? PARTNER_CLUB_TELEMETRY[0],
    [leftId]
  );
  const rightClub = useMemo(
    () => PARTNER_CLUB_TELEMETRY.find((c) => c.id === rightId) ?? PARTNER_CLUB_TELEMETRY[6],
    [rightId]
  );
  const thirdClub = useMemo(
    () =>
      thirdId
        ? PARTNER_CLUB_TELEMETRY.find((c) => c.id === thirdId) ?? null
        : null,
    [thirdId]
  );

  const biomechRows = useMemo<RadarDatum[]>(
    () =>
      BIOMECH_AXIS_META.map((meta) => ({
        key: meta.key,
        label: isFr ? meta.shortFr : meta.shortEn,
        fullLabel: isFr ? meta.labelFr : meta.labelEn,
        description: isFr ? meta.descriptionFr : meta.descriptionEn,
        category: meta.category,
        left: leftClub.biomechanics[meta.key].score,
        right: rightClub.biomechanics[meta.key].score,
        third: thirdClub ? thirdClub.biomechanics[meta.key].score : 0,
        leftRaw: leftClub.biomechanics[meta.key].rawValue,
        rightRaw: rightClub.biomechanics[meta.key].rawValue,
        thirdRaw: thirdClub ? thirdClub.biomechanics[meta.key].rawValue : undefined,
      })),
    [leftClub, rightClub, thirdClub, isFr]
  );

  const overallRows = useMemo<RadarDatum[]>(
    () => [
      {
        key: 'power',
        label: isFr ? 'Puissance' : 'Power',
        fullLabel: isFr ? 'Puissance Globale' : 'Overall Power',
        description: isFr
          ? 'Capacité globale de production de force.'
          : 'Composite mechanical force output capacity.',
        category: 'general',
        left: leftClub.radar.power,
        right: rightClub.radar.power,
        third: thirdClub?.radar.power ?? 0,
      },
      {
        key: 'speed',
        label: isFr ? 'Vitesse' : 'Speed',
        fullLabel: isFr ? 'Vitesse Globale' : 'Overall Speed',
        description: isFr
          ? 'Indice synthétique de vélocité de déplacement.'
          : 'Composite movement and transition speed index.',
        category: 'general',
        left: leftClub.radar.speed,
        right: rightClub.radar.speed,
        third: thirdClub?.radar.speed ?? 0,
      },
      {
        key: 'consistency',
        label: isFr ? 'Régularité' : 'Consistency',
        fullLabel: isFr ? 'Régularité' : 'Consistency',
        description: isFr
          ? 'Stabilité biomécanique entre les répétitions.'
          : 'Repeatability across consecutive tracked trials.',
        category: 'general',
        left: leftClub.radar.consistency,
        right: rightClub.radar.consistency,
        third: thirdClub?.radar.consistency ?? 0,
      },
      {
        key: 'technique',
        label: isFr ? 'Technique' : 'Technique',
        fullLabel: isFr ? 'Technique' : 'Technique',
        description: isFr
          ? 'Précision cinématique et alignement articulaire.'
          : 'Kinematic precision and joint alignment score.',
        category: 'general',
        left: leftClub.radar.technique,
        right: rightClub.radar.technique,
        third: thirdClub?.radar.technique ?? 0,
      },
      {
        key: 'efficiency',
        label: isFr ? 'Efficacité' : 'Efficiency',
        fullLabel: isFr ? 'Efficacité' : 'Efficiency',
        description: isFr
          ? 'Ratio rendement / coût énergétique.'
          : 'Output-to-energy transfer efficiency ratio.',
        category: 'general',
        left: leftClub.radar.efficiency,
        right: rightClub.radar.efficiency,
        third: thirdClub?.radar.efficiency ?? 0,
      },
    ],
    [leftClub, rightClub, thirdClub, isFr]
  );

  const activeRows = lens === 'biomechanics' ? biomechRows : overallRows;

  const focusedAxis = useMemo(
    () => activeRows.find((r) => r.key === focusedAxisKey) ?? activeRows[0],
    [activeRows, focusedAxisKey]
  );

  const powerSubIndex = useMemo(
    () => ({
      left: avgScores(leftClub, POWER_KEYS),
      right: avgScores(rightClub, POWER_KEYS),
      third: thirdClub ? avgScores(thirdClub, POWER_KEYS) : null,
    }),
    [leftClub, rightClub, thirdClub]
  );

  const velocitySubIndex = useMemo(
    () => ({
      left: avgScores(leftClub, VELOCITY_KEYS),
      right: avgScores(rightClub, VELOCITY_KEYS),
      third: thirdClub ? avgScores(thirdClub, VELOCITY_KEYS) : null,
    }),
    [leftClub, rightClub, thirdClub]
  );

  const trendData = useMemo(
    () =>
      leftClub.weeklyIndex.map((pt, idx) => ({
        period: pt.period,
        leftScore: pt.score,
        rightScore: rightClub.weeklyIndex[idx]?.score ?? pt.score,
        ...(thirdClub ? { thirdScore: thirdClub.weeklyIndex[idx]?.score ?? pt.score } : {}),
      })),
    [leftClub, rightClub, thirdClub]
  );

  const radarDomain = useMemo<[number, number]>(() => {
    if (domainMode === 'full') return [0, 100];
    const values: number[] = [];
    activeRows.forEach((row) => {
      if (showLeft) values.push(row.left);
      if (showRight) values.push(row.right);
      if (showThird && thirdClub) values.push(row.third);
    });
    const minVal = values.length > 0 ? Math.min(...values) : 70;
    return [Math.max(0, Math.floor((minVal - 6) / 5) * 5), 100];
  }, [domainMode, activeRows, showLeft, showRight, showThird, thirdClub]);

  const handleSwap = () => {
    triggerHaptic('select');
    setLeftId(rightId);
    setRightId(leftId);
  };

  const handlePreset = (nextLeft: string, nextRight: string) => {
    triggerHaptic('select');
    setLeftId(nextLeft);
    setRightId(nextRight);
    setShowLeft(true);
    setShowRight(true);
    logAnalyticsEvent('partner_club_compare', {
      left_club: nextLeft,
      right_club: nextRight,
      lens,
    });
  };

  const handleAddThirdClub = () => {
    triggerHaptic('select');
    const candidate = PARTNER_CLUB_TELEMETRY.find(
      (c) => c.id !== leftId && c.id !== rightId && c.sport === leftClub.sport
    ) ?? PARTNER_CLUB_TELEMETRY.find((c) => c.id !== leftId && c.id !== rightId);
    if (candidate) {
      setThirdId(candidate.id);
      setShowThird(true);
      logAnalyticsEvent('partner_club_compare', {
        left_club: leftId,
        right_club: rightId,
        third_club: candidate.id,
        lens,
      });
    }
  };

  const handleLensChange = (nextLens: RadarLens) => {
    triggerHaptic('select');
    setLens(nextLens);
    setFocusedAxisKey(nextLens === 'biomechanics' ? 'peakPower' : 'power');
  };

  const handleExport = () => {
    triggerHaptic('success');
    const headers = thirdClub
      ? [
          'Metric',
          `${leftClub.name} Score`,
          `${leftClub.name} Raw`,
          `${rightClub.name} Score`,
          `${rightClub.name} Raw`,
          `${thirdClub.name} Score`,
          `${thirdClub.name} Raw`,
          'Delta (A-B)',
        ]
      : [
          'Metric',
          `${leftClub.name} Score`,
          `${leftClub.name} Raw`,
          `${rightClub.name} Score`,
          `${rightClub.name} Raw`,
          'Delta (A-B)',
        ];

    const rows = [
      [
        'AI Index',
        leftClub.aiIndex,
        `${leftClub.sessionsCount} sessions`,
        rightClub.aiIndex,
        `${rightClub.sessionsCount} sessions`,
        ...(thirdClub ? [thirdClub.aiIndex, `${thirdClub.sessionsCount} sessions`] : []),
        (leftClub.aiIndex - rightClub.aiIndex).toFixed(1),
      ],
      [
        'Power Sub-Index',
        powerSubIndex.left,
        'Peak/RFD/Impulse',
        powerSubIndex.right,
        'Peak/RFD/Impulse',
        ...(thirdClub ? [powerSubIndex.third ?? '', 'Peak/RFD/Impulse'] : []),
        (powerSubIndex.left - powerSubIndex.right).toFixed(1),
      ],
      [
        'Velocity Sub-Index',
        velocitySubIndex.left,
        'Peak/Release/Endur.',
        velocitySubIndex.right,
        'Peak/Release/Endur.',
        ...(thirdClub ? [velocitySubIndex.third ?? '', 'Peak/Release/Endur.'] : []),
        (velocitySubIndex.left - velocitySubIndex.right).toFixed(1),
      ],
      ...activeRows.map((row) => [
        row.fullLabel,
        row.left,
        row.leftRaw ?? '',
        row.right,
        row.rightRaw ?? '',
        ...(thirdClub ? [row.third, row.thirdRaw ?? ''] : []),
        row.left - row.right,
      ]),
    ];

    const suffix = thirdClub ? `${leftClub.id}-vs-${rightClub.id}-vs-${thirdClub.id}` : `${leftClub.id}-vs-${rightClub.id}`;
    downloadCsv(`motion-ai-biomech-${suffix}.csv`, headers, rows);
  };

  const indexDelta = Number((leftClub.aiIndex - rightClub.aiIndex).toFixed(1));
  const powerDelta = Number((powerSubIndex.left - powerSubIndex.right).toFixed(1));
  const velocityDelta = Number((velocitySubIndex.left - velocitySubIndex.right).toFixed(1));

  return (
    <div
      id="partner-club-compare"
      className="rounded-2xl border border-white/12 bg-[#0D0E1B] overflow-hidden"
    >
      {/* Top Selector Bar */}
      <div className="px-6 py-5 border-b border-white/10 bg-[#0B0C18] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#24D9FF]">
              {isFr ? 'Analyse Biomécanique Interactive' : 'Interactive Biomechanical Radar'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white mt-0.5">
              {isFr
                ? 'Comparatif Puissance & Vitesse par Club'
                : 'Partner Club Power & Velocity Comparison'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!thirdClub && (
              <button
                type="button"
                onClick={handleAddThirdClub}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 border border-[#A96BFF]/40 rounded-lg bg-[#A96BFF]/10 hover:bg-[#A96BFF]/20 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-[#A96BFF]" aria-hidden="true" />
                <span>{isFr ? 'Ajouter 3e club' : 'Overlay 3rd Club'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 border border-white/15 rounded-lg bg-[#070710] hover:border-[#24D9FF]/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
              <span>{isFr ? 'Exporter CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        {/* Club Selectors + Swap Button */}
        <div
          className={`grid grid-cols-1 gap-3 items-end ${
            thirdClub ? 'lg:grid-cols-[1fr_auto_1fr_1fr]' : 'md:grid-cols-[1fr_auto_1fr]'
          }`}
        >
          <div>
            <label
              htmlFor="club-compare-left"
              className="block text-[11px] font-mono uppercase tracking-wider text-[#24D9FF] mb-1.5"
            >
              {isFr ? 'Club A (Cyan)' : 'Club A (Cyan)'}
            </label>
            <select
              id="club-compare-left"
              value={leftId}
              onChange={(e) => {
                triggerHaptic('select');
                setLeftId(e.target.value);
                setShowLeft(true);
                logAnalyticsEvent('partner_club_compare', {
                  left_club: e.target.value,
                  right_club: rightId,
                  lens,
                });
              }}
              className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070710] border border-[#24D9FF]/40 rounded-lg focus:outline-none focus:border-[#24D9FF] cursor-pointer"
            >
              {PARTNER_CLUB_TELEMETRY.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name} — {isFr ? club.sportLabelFr : club.sportLabelEn}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label={isFr ? 'Inverser les clubs A et B' : 'Swap Club A and B'}
            className="h-[42px] px-3 inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#070710] text-slate-300 hover:text-white hover:border-[#24D9FF]/50 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div>
            <label
              htmlFor="club-compare-right"
              className="block text-[11px] font-mono uppercase tracking-wider text-[#FF6B1A] mb-1.5"
            >
              {isFr ? 'Club B (Orange)' : 'Club B (Orange)'}
            </label>
            <select
              id="club-compare-right"
              value={rightId}
              onChange={(e) => {
                triggerHaptic('select');
                setRightId(e.target.value);
                setShowRight(true);
                logAnalyticsEvent('partner_club_compare', {
                  left_club: leftId,
                  right_club: e.target.value,
                  lens,
                });
              }}
              className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070710] border border-[#FF6B1A]/40 rounded-lg focus:outline-none focus:border-[#FF6B1A] cursor-pointer"
            >
              {PARTNER_CLUB_TELEMETRY.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name} — {isFr ? club.sportLabelFr : club.sportLabelEn}
                </option>
              ))}
            </select>
          </div>

          {thirdClub && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="club-compare-third"
                  className="block text-[11px] font-mono uppercase tracking-wider text-[#A96BFF]"
                >
                  {isFr ? 'Club C (Violet)' : 'Club C (Violet)'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setThirdId(null);
                  }}
                  aria-label={isFr ? 'Retirer le 3e club' : 'Remove 3rd club'}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <select
                id="club-compare-third"
                value={thirdClub.id}
                onChange={(e) => {
                  triggerHaptic('select');
                  setThirdId(e.target.value);
                  setShowThird(true);
                }}
                className="w-full px-3.5 py-2.5 text-sm text-white bg-[#070710] border border-[#A96BFF]/40 rounded-lg focus:outline-none focus:border-[#A96BFF] cursor-pointer"
              >
                {PARTNER_CLUB_TELEMETRY.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name} — {isFr ? club.sportLabelFr : club.sportLabelEn}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Quick-Compare Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-400 mr-1">
            {isFr ? 'Sélections rapides :' : 'Quick matchups:'}
          </span>
          {CLUB_COMPARE_PRESETS.map((preset) => {
            const active = leftId === preset.leftId && rightId === preset.rightId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.leftId, preset.rightId)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#24D9FF]/60 bg-[#24D9FF]/12 text-[#24D9FF]'
                    : 'border-white/10 bg-[#070710] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Comparative Body */}
      <div className="p-6 space-y-6">
        {/* Club A vs Club B Summary Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { club: leftClub, accent: '#24D9FF', label: 'A', delta: indexDelta },
            { club: rightClub, accent: '#FF6B1A', label: 'B', delta: -indexDelta },
          ].map(({ club, accent, label, delta }) => (
            <div
              key={`${label}-${club.id}`}
              className="rounded-xl border border-white/10 bg-[#070710] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <ClubBadge club={club} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">
                      <span style={{ color: accent }} className="font-semibold">
                        Club {label}
                      </span>
                      <span className="text-slate-600 mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{isFr ? club.sportLabelFr : club.sportLabelEn}</span>
                    </p>
                    <h4 className="font-display text-2xl font-bold uppercase text-white leading-tight truncate">
                      {club.name}
                    </h4>
                    <p className="text-xs text-slate-400 truncate">
                      {isFr ? club.categoryFr : club.categoryEn} · {club.sessionsCount}{' '}
                      {isFr ? 'tests' : 'sessions'}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    AI Index
                  </p>
                  <p
                    className="font-mono text-3xl font-bold tabular-nums leading-none mt-1"
                    style={{ color: accent }}
                  >
                    {club.aiIndex.toFixed(1)}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-slate-400 mt-1">
                    {delta > 0
                      ? `+${delta.toFixed(1)} ${isFr ? 'devant' : 'ahead'}`
                      : delta < 0
                      ? `${delta.toFixed(1)} ${isFr ? 'retard' : 'behind'}`
                      : isFr
                      ? 'Égalité'
                      : 'Tied'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    {isFr ? club.primaryMetricLabelFr : club.primaryMetricLabelEn}
                  </p>
                  <p className="font-mono text-sm font-semibold tabular-nums text-white mt-0.5">
                    {club.primaryMetricValue}
                  </p>
                </div>
                {club.secondaryMetrics.map((m) => (
                  <div key={m.labelEn}>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      {isFr ? m.labelFr : m.labelEn}
                    </p>
                    <p className="font-mono text-sm font-semibold tabular-nums text-slate-200 mt-0.5">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {onFilterBySport && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('select');
                      onFilterBySport(club.sport);
                      if (onSearchQuery) onSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <Filter className="w-3.5 h-3.5" style={{ color: accent }} aria-hidden="true" />
                    <span>
                      {isFr
                        ? `Filtrer le classement : ${club.sportLabelFr}`
                        : `Filter table by ${club.sportLabelEn}`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Hero Interactive Recharts Radar + Focused Axis Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Radar Card */}
          <motion.div
            key={`radar-card-${comparePulseToken}`}
            initial={{ opacity: 0.96, y: prefersReduced ? 0 : 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-7 rounded-xl border border-white/10 bg-[#070710] p-5 flex flex-col relative overflow-hidden ${
              comparePulseToken > 0 && !prefersReduced ? 'radar-compare-flash' : ''
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4 relative z-10">
              <div>
                <h4 className="font-display text-xl font-bold uppercase tracking-tight text-white">
                  {lens === 'biomechanics'
                    ? isFr
                      ? 'Radar Biomécanique : Puissance & Vitesse'
                      : 'Biomechanical Power & Velocity Radar'
                    : isFr
                    ? 'Profil Télémétrique Global'
                    : 'Overall Telemetry Profile'}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {lens === 'biomechanics'
                    ? isFr
                      ? 'Survolez ou cliquez un point pour inspecter les unités brutes (W, m/s, kN/s, N·s)'
                      : 'Hover or click any vertex for raw physical units (W, m/s, kN/s, N·s) and deltas'
                    : isFr
                    ? 'Indice normalisé 0–100 sur 5 axes généraux'
                    : 'Normalized 0–100 index across 5 general performance axes'}
                </p>
              </div>

              {/* Lens Switcher + Domain Zoom */}
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label={isFr ? 'Mode du radar' : 'Radar metric lens'}
                  className="inline-flex rounded-lg border border-white/10 bg-[#0D0E1B] p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={lens === 'biomechanics'}
                    onClick={() => handleLensChange('biomechanics')}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      lens === 'biomechanics'
                        ? 'bg-[#8D3CFF] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {isFr ? 'Puiss. & Vit.' : 'Power & Vel.'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={lens === 'overall'}
                    onClick={() => handleLensChange('overall')}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      lens === 'overall'
                        ? 'bg-[#8D3CFF] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {isFr ? 'Global' : 'Overall'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setDomainMode((prev) => (prev === 'zoom' ? 'full' : 'zoom'));
                  }}
                  className="px-2.5 py-1.5 text-[11px] font-mono rounded-lg border border-white/10 bg-[#0D0E1B] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {domainMode === 'zoom' ? `${radarDomain[0]}–100` : '0–100'}
                </button>
              </div>
            </div>

            {/* Interactive Visibility Toggles (acts as clickable legend) */}
            <div className="flex flex-wrap items-center gap-2 mb-2 relative z-10">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  setShowLeft((prev) => (prev && !showRight && !(thirdClub && showThird) ? prev : !prev));
                }}
                aria-pressed={showLeft}
                className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                  showLeft
                    ? 'border-[#24D9FF]/50 bg-[#24D9FF]/10 text-white'
                    : 'border-white/10 bg-transparent text-slate-500'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#24D9FF]" aria-hidden="true" />
                <span>{leftClub.shortName}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  setShowRight((prev) => (prev && !showLeft && !(thirdClub && showThird) ? prev : !prev));
                }}
                aria-pressed={showRight}
                className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                  showRight
                    ? 'border-[#FF6B1A]/50 bg-[#FF6B1A]/10 text-white'
                    : 'border-white/10 bg-transparent text-slate-500'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B1A]" aria-hidden="true" />
                <span>{rightClub.shortName}</span>
              </button>

              {thirdClub && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setShowThird((prev) => (prev && !showLeft && !showRight ? prev : !prev));
                  }}
                  aria-pressed={showThird}
                  className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    showThird
                      ? 'border-[#A96BFF]/50 bg-[#A96BFF]/10 text-white'
                      : 'border-white/10 bg-transparent text-slate-500'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A96BFF]" aria-hidden="true" />
                  <span>{thirdClub.shortName}</span>
                </button>
              )}
            </div>

            <motion.div
              key={radarAnimKey}
              initial={prefersReduced ? false : { opacity: 0.35, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-[340px] w-full flex-1 flex items-center justify-center"
            >
              {/* Subtle Ambient Concentric Pulse Rings + Telemetry Sweep Cone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <div className="relative w-[240px] h-[240px] rounded-full border border-[#24D9FF]/15 radar-ring-breathe">
                  <div
                    className="absolute inset-6 rounded-full border border-[#8D3CFF]/15 radar-ring-breathe"
                    style={{ animationDelay: '0.9s' }}
                  />
                  <div className="absolute inset-0 rounded-full radar-sweep-cone opacity-75" />
                </div>
              </div>

              <ResponsiveContainer width="100%" height="100%">
                <RadarChart key={radarAnimKey} data={activeRows} outerRadius="74%">
                  <defs>
                    <radialGradient id="radarFillCyan" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#24D9FF" stopOpacity={0.08} />
                      <stop offset="100%" stopColor="#24D9FF" stopOpacity={0.34} />
                    </radialGradient>
                    <radialGradient id="radarFillOrange" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#FF6B1A" stopOpacity={0.06} />
                      <stop offset="100%" stopColor="#FF6B1A" stopOpacity={0.3} />
                    </radialGradient>
                    <radialGradient id="radarFillViolet" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#A96BFF" stopOpacity={0.05} />
                      <stop offset="100%" stopColor="#A96BFF" stopOpacity={0.28} />
                    </radialGradient>
                  </defs>
                  <PolarGrid stroke="rgba(255,255,255,0.14)" gridType="polygon" />
                  <PolarAngleAxis
                    dataKey="label"
                    tick={{ fill: '#E2E8F0', fontSize: 12, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={radarDomain}
                    tick={{ fill: '#64748B', fontSize: 10 }}
                    axisLine={false}
                    tickCount={4}
                  />
                  <Tooltip
                    content={
                      <RadarBiomechTooltip
                        leftClub={leftClub}
                        rightClub={rightClub}
                        thirdClub={thirdClub}
                        showLeft={showLeft}
                        showRight={showRight}
                        showThird={showThird}
                        isFr={isFr}
                      />
                    }
                  />
                  {showLeft && (
                    <Radar
                      name={leftClub.shortName}
                      dataKey="left"
                      stroke="#24D9FF"
                      fill="url(#radarFillCyan)"
                      strokeWidth={2.5}
                      isAnimationActive={!prefersReduced}
                      animationBegin={0}
                      animationDuration={820}
                      animationEasing="ease-out"
                      dot={(dotProps) => (
                        <PulsingRadarDot
                          key={`dot-left-${dotProps.index}`}
                          cx={dotProps.cx}
                          cy={dotProps.cy}
                          payload={dotProps.payload as RadarDatum | undefined}
                          color="#24D9FF"
                          focusedAxisKey={focusedAxisKey}
                          delayMs={(dotProps.index ?? 0) * 180}
                          reducedMotion={prefersReduced}
                          onFocusAxis={setFocusedAxisKey}
                        />
                      )}
                      activeDot={{
                        r: 6.5,
                        fill: '#24D9FF',
                        stroke: '#FFFFFF',
                        strokeWidth: 2,
                      }}
                    />
                  )}
                  {showRight && (
                    <Radar
                      name={rightClub.shortName}
                      dataKey="right"
                      stroke="#FF6B1A"
                      fill="url(#radarFillOrange)"
                      strokeWidth={2.5}
                      isAnimationActive={!prefersReduced}
                      animationBegin={140}
                      animationDuration={880}
                      animationEasing="ease-out"
                      dot={(dotProps) => (
                        <PulsingRadarDot
                          key={`dot-right-${dotProps.index}`}
                          cx={dotProps.cx}
                          cy={dotProps.cy}
                          payload={dotProps.payload as RadarDatum | undefined}
                          color="#FF6B1A"
                          focusedAxisKey={focusedAxisKey}
                          delayMs={320 + (dotProps.index ?? 0) * 180}
                          reducedMotion={prefersReduced}
                          onFocusAxis={setFocusedAxisKey}
                        />
                      )}
                      activeDot={{
                        r: 6.5,
                        fill: '#FF6B1A',
                        stroke: '#FFFFFF',
                        strokeWidth: 2,
                      }}
                    />
                  )}
                  {showThird && thirdClub && (
                    <Radar
                      name={thirdClub.shortName}
                      dataKey="third"
                      stroke="#A96BFF"
                      fill="url(#radarFillViolet)"
                      strokeWidth={2.2}
                      strokeDasharray="4 3"
                      isAnimationActive={!prefersReduced}
                      animationBegin={260}
                      animationDuration={940}
                      animationEasing="ease-out"
                      dot={(dotProps) => (
                        <PulsingRadarDot
                          key={`dot-third-${dotProps.index}`}
                          cx={dotProps.cx}
                          cy={dotProps.cy}
                          payload={dotProps.payload as RadarDatum | undefined}
                          color="#A96BFF"
                          focusedAxisKey={focusedAxisKey}
                          delayMs={640 + (dotProps.index ?? 0) * 180}
                          reducedMotion={prefersReduced}
                          onFocusAxis={setFocusedAxisKey}
                        />
                      )}
                      activeDot={{
                        r: 6,
                        fill: '#A96BFF',
                        stroke: '#FFFFFF',
                        strokeWidth: 2,
                      }}
                    />
                  )}
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          </motion.div>

          {/* Right Column: Power vs Velocity Sub-Indices + Interactive Axis Inspector */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Sub-Index Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="rounded-xl border border-white/10 bg-[#070710] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#FF6B1A]" aria-hidden="true" />
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                      {isFr ? 'Indice Puissance' : 'Power Sub-Index'}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      powerDelta > 0
                        ? 'text-[#24D9FF]'
                        : powerDelta < 0
                        ? 'text-[#FF6B1A]'
                        : 'text-slate-400'
                    }`}
                  >
                    {powerDelta > 0
                      ? `${leftClub.shortName} +${powerDelta.toFixed(1)}`
                      : powerDelta < 0
                      ? `${rightClub.shortName} +${Math.abs(powerDelta).toFixed(1)}`
                      : isFr
                      ? 'Égalité'
                      : 'Even'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mb-3">
                  {isFr
                    ? 'Moyenne : Puissance max, RFD, Impulsion motrice'
                    : 'Avg of Peak Power, RFD & Drive Impulse'}
                </p>
                <div className="flex items-baseline justify-between gap-3 font-mono tabular-nums">
                  <span className="text-xl font-bold text-[#24D9FF]">
                    {powerSubIndex.left.toFixed(1)}{' '}
                    <span className="text-[10px] font-normal text-slate-400">
                      {leftClub.shortName}
                    </span>
                  </span>
                  <span className="text-xs text-slate-600">vs</span>
                  <span className="text-xl font-bold text-[#FF6B1A]">
                    {powerSubIndex.right.toFixed(1)}{' '}
                    <span className="text-[10px] font-normal text-slate-400">
                      {rightClub.shortName}
                    </span>
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070710] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                      {isFr ? 'Indice Vitesse' : 'Velocity Sub-Index'}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      velocityDelta > 0
                        ? 'text-[#24D9FF]'
                        : velocityDelta < 0
                        ? 'text-[#FF6B1A]'
                        : 'text-slate-400'
                    }`}
                  >
                    {velocityDelta > 0
                      ? `${leftClub.shortName} +${velocityDelta.toFixed(1)}`
                      : velocityDelta < 0
                      ? `${rightClub.shortName} +${Math.abs(velocityDelta).toFixed(1)}`
                      : isFr
                      ? 'Égalité'
                      : 'Even'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mb-3">
                  {isFr
                    ? 'Moyenne : Vit. pointe, Vit. libération, Endurance puiss.'
                    : 'Avg of Peak Vel., Release Vel. & Power Endurance'}
                </p>
                <div className="flex items-baseline justify-between gap-3 font-mono tabular-nums">
                  <span className="text-xl font-bold text-[#24D9FF]">
                    {velocitySubIndex.left.toFixed(1)}{' '}
                    <span className="text-[10px] font-normal text-slate-400">
                      {leftClub.shortName}
                    </span>
                  </span>
                  <span className="text-xs text-slate-600">vs</span>
                  <span className="text-xl font-bold text-[#FF6B1A]">
                    {velocitySubIndex.right.toFixed(1)}{' '}
                    <span className="text-[10px] font-normal text-slate-400">
                      {rightClub.shortName}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Axis Focus Panel */}
            <div className="rounded-xl border border-white/10 bg-[#070710] p-4 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-[#A96BFF]" aria-hidden="true" />
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
                    {isFr ? 'Inspecter un axe biomécanique' : 'Inspect Axis Telemetry'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5 mb-4">
                  {activeRows.map((row) => {
                    const active = row.key === focusedAxis.key;
                    return (
                      <button
                        key={row.key}
                        type="button"
                        onClick={() => {
                          triggerHaptic('soft');
                          setFocusedAxisKey(row.key);
                        }}
                        className={`px-2.5 py-1.5 text-left text-xs rounded-md border transition-colors cursor-pointer truncate ${
                          active
                            ? 'border-[#24D9FF]/60 bg-[#24D9FF]/12 text-white font-medium'
                            : 'border-white/10 bg-[#0D0E1B] text-slate-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {row.label}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-3">
                  <h5 className="text-sm font-semibold text-white">{focusedAxis.fullLabel}</h5>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {focusedAxis.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    club: leftClub,
                    score: focusedAxis.left,
                    raw: focusedAxis.leftRaw,
                    color: '#24D9FF',
                  },
                  {
                    club: rightClub,
                    score: focusedAxis.right,
                    raw: focusedAxis.rightRaw,
                    color: '#FF6B1A',
                  },
                  ...(thirdClub
                    ? [
                        {
                          club: thirdClub,
                          score: focusedAxis.third,
                          raw: focusedAxis.thirdRaw,
                          color: '#A96BFF',
                        },
                      ]
                    : []),
                ].map((item) => (
                  <div key={item.club.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                      <span className="font-medium text-slate-200 truncate">{item.club.name}</span>
                      <span
                        className="font-mono font-semibold tabular-nums shrink-0"
                        style={{ color: item.color }}
                      >
                        {item.score}/100
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${item.score}%`, backgroundColor: item.color }}
                      />
                    </div>
                    {item.raw && (
                      <p className="text-[11px] font-mono text-slate-400 mt-1">{item.raw}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 6-Week Progression + Metric-by-Metric Delta Row */}
        <div className="rounded-xl border border-white/10 bg-[#070710] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h4 className="font-display text-lg font-bold uppercase tracking-tight text-white">
                {isFr ? 'Progression sur 6 Semaines' : '6-Week Index Progression'}
              </h4>
              <p className="text-xs text-slate-400">
                {leftClub.name} vs {rightClub.name}
                {thirdClub ? ` vs ${thirdClub.name}` : ''}
              </p>
            </div>
          </div>

          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 6, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="period"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[80, 98]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0C18',
                    borderColor: 'rgba(255,255,255,0.15)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                {showLeft && (
                  <Area
                    type="monotone"
                    dataKey="leftScore"
                    name={leftClub.shortName}
                    stroke="#24D9FF"
                    fill="#24D9FF"
                    fillOpacity={0.14}
                    strokeWidth={2.2}
                  />
                )}
                {showRight && (
                  <Area
                    type="monotone"
                    dataKey="rightScore"
                    name={rightClub.shortName}
                    stroke="#FF6B1A"
                    fill="#FF6B1A"
                    fillOpacity={0.11}
                    strokeWidth={2.2}
                  />
                )}
                {showThird && thirdClub && (
                  <Area
                    type="monotone"
                    dataKey="thirdScore"
                    name={thirdClub.shortName}
                    stroke="#A96BFF"
                    fill="#A96BFF"
                    fillOpacity={0.08}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div
            className={`mt-4 pt-4 border-t border-white/10 grid gap-3 text-center ${
              activeRows.length === 6 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-3 sm:grid-cols-5'
            }`}
          >
            {activeRows.map((row) => {
              const diff = row.left - row.right;
              const isSelected = row.key === focusedAxis.key;
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setFocusedAxisKey(row.key);
                  }}
                  className={`rounded-lg py-2 px-1 transition-colors cursor-pointer ${
                    isSelected ? 'bg-white/6' : 'hover:bg-white/4'
                  }`}
                >
                  <p className="text-[10px] text-slate-400 truncate">{row.label}</p>
                  <p className="font-mono text-xs font-semibold tabular-nums text-white mt-0.5">
                    {row.left}/{row.right}
                  </p>
                  <p
                    className={`font-mono text-[10px] tabular-nums mt-0.5 ${
                      diff > 0
                        ? 'text-[#24D9FF]'
                        : diff < 0
                        ? 'text-[#FF6B1A]'
                        : 'text-slate-500'
                    }`}
                  >
                    {diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : '0'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
