import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  Activity,
  Anchor,
  ArrowUpRight,
  BarChart3,
  RefreshCw,
  Trash2,
  Trophy,
  Waves,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePerformanceSync } from '../context/PerformanceSyncContext';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerHaptic } from '../utils/haptics';
import {
  clearSavedSessions,
  getSavedSessions,
  SESSIONS_UPDATED_EVENT,
  StoredAthleteSession,
} from '../utils/storage';

type DisciplineFilter = 'all' | 'rowing' | 'sailing';

interface RowingLeader {
  rank: number;
  id: string;
  athlete: string;
  club: string;
  division: string;
  splitTime: string;
  cadenceSpm: number;
  powerW: number;
  speedKmh: number;
  aiScore: number;
  delta: string;
  isLocal?: boolean;
}

interface SailingLeader {
  rank: number;
  id: string;
  athlete: string;
  club: string;
  sailNumber: string;
  regattaPoints: number;
  avgSpeedKts: number;
  sailAngleDeg: number;
  stabilityPct: number;
  aiScore: number;
  delta: string;
  isLocal?: boolean;
}

interface RowingTrendPoint {
  period: string;
  topPowerW: number;
  avgPowerW: number;
  cadenceSpm: number;
  speedKmh: number;
}

interface SailingTrendPoint {
  period: string;
  topSpeedKts: number;
  avgSpeedKts: number;
  stabilityPct: number;
  sailAngleDeg: number;
}

interface CombinedTrendPoint {
  period: string;
  rowingScore: number;
  sailingScore: number;
  telemetryConsistency: number;
}

interface GlobalMetricsPayload {
  updatedAt: string;
  seasonTag: string;
  summary: {
    trackedSessions: number;
    activeRowers: number;
    activeSailors: number;
    avgRowingPowerW: number;
    avgSailingSpeedKts: number;
    avgStabilityPct: number;
  };
  combinedTrends: CombinedTrendPoint[];
  rowing: {
    trends: RowingTrendPoint[];
    leaderboard: RowingLeader[];
  };
  sailing: {
    trends: SailingTrendPoint[];
    leaderboard: SailingLeader[];
  };
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string | number;
}

const CustomChartTooltip: React.FC<CustomChartTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-white/15 bg-[#0B0C18] px-3.5 py-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
        {label}
      </p>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? 'series'}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: entry.color ?? '#24D9FF' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-white">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface GlobalPerformanceMetricsSectionProps {
  onSelectApp: (slug: string) => void;
}

export const GlobalPerformanceMetricsSection: React.FC<
  GlobalPerformanceMetricsSectionProps
> = ({ onSelectApp }) => {
  const { language, t } = useLanguage();
  const { isSynced } = usePerformanceSync();
  const syncPulseClass = isSynced ? 'perf-sync-active' : '';
  const cyanGradId = useId();
  const purpleGradId = useId();

  const [filter, setFilter] = useState<DisciplineFilter>('all');
  const [data, setData] = useState<GlobalMetricsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localSessions, setLocalSessions] = useState<StoredAthleteSession[]>(() =>
    getSavedSessions()
  );

  useEffect(() => {
    const syncLocal = () => setLocalSessions(getSavedSessions());
    window.addEventListener(SESSIONS_UPDATED_EVENT, syncLocal);
    return () => window.removeEventListener(SESSIONS_UPDATED_EVENT, syncLocal);
  }, []);

  const fetchMetrics = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const cacheBust = isManualRefresh ? `?t=${Date.now()}` : '';
      const response = await fetch(
        `/data/global-performance-metrics.json${cacheBust}`,
        {
          headers: { Accept: 'application/json' },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload: GlobalMetricsPayload = await response.json();
      setData(payload);
    } catch {
      setError('FETCH_ERROR');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics(false);
  }, [fetchMetrics]);

  const speedUnit = language === 'fr' ? 'nds' : 'kts';

  // Merge locally persisted sandbox sessions with fetched JSON leaderboard
  const mergedRowingLeaderboard = useMemo<RowingLeader[]>(() => {
    if (!data) return [];
    const customRowing: RowingLeader[] = localSessions
      .filter((s) => s.sport === 'Rowing')
      .map((s) => ({
        rank: 0,
        id: s.id,
        athlete: s.athlete,
        club: s.club,
        division: 'LOCAL',
        splitTime: s.splitTime ?? s.primaryStat,
        cadenceSpm: s.cadenceSpm ?? 32,
        powerW: s.powerW ?? 290,
        speedKmh: s.speedKmh ?? 16.5,
        aiScore: s.aiScore,
        delta: 'NEW',
        isLocal: true,
      }));
    return [...customRowing, ...data.rowing.leaderboard]
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((row, idx) => ({ ...row, rank: idx + 1 }));
  }, [data, localSessions]);

  const mergedSailingLeaderboard = useMemo<SailingLeader[]>(() => {
    if (!data) return [];
    const customSailing: SailingLeader[] = localSessions
      .filter((s) => s.sport === 'Sailing')
      .map((s) => ({
        rank: 0,
        id: s.id,
        athlete: s.athlete,
        club: s.club,
        sailNumber: 'LOCAL',
        regattaPoints: s.regattaPoints ?? 6,
        avgSpeedKts: s.avgSpeedKts ?? 11.4,
        sailAngleDeg: s.sailAngleDeg ?? 31,
        stabilityPct: s.stabilityPct ?? 88,
        aiScore: s.aiScore,
        delta: 'NEW',
        isLocal: true,
      }));
    return [...customSailing, ...data.sailing.leaderboard]
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((sail, idx) => ({ ...sail, rank: idx + 1 }));
  }, [data, localSessions]);

  // Build normalized bar chart data matching active discipline tab
  const barChartData = useMemo<
    { name: string; primaryMetric: number; aiScore: number }[]
  >(() => {
    if (!data) return [];

    if (filter === 'rowing') {
      return mergedRowingLeaderboard.slice(0, 6).map((row) => ({
        name: row.athlete,
        primaryMetric: row.powerW,
        aiScore: row.aiScore,
      }));
    }

    if (filter === 'sailing') {
      return mergedSailingLeaderboard.slice(0, 6).map((sail) => ({
        name: sail.athlete,
        primaryMetric: sail.stabilityPct,
        aiScore: sail.aiScore,
      }));
    }

    // Combined top 3 rowers + top 3 sailors
    const topRowers = mergedRowingLeaderboard.slice(0, 3).map((row) => ({
      name: `${row.athlete} (Row)`,
      primaryMetric: Number((row.powerW / 4).toFixed(1)),
      aiScore: row.aiScore,
    }));
    const topSailors = mergedSailingLeaderboard.slice(0, 3).map((sail) => ({
      name: `${sail.athlete} (Sail)`,
      primaryMetric: sail.stabilityPct,
      aiScore: sail.aiScore,
    }));
    return [...topRowers, ...topSailors];
  }, [data, filter, mergedRowingLeaderboard, mergedSailingLeaderboard]);

  // Combined unified leaderboard rows when "all" is active
  const combinedLeaderboard = useMemo(() => {
    if (!data) return [];
    const rowingEntries = mergedRowingLeaderboard.slice(0, 5).map((r) => ({
      id: r.id,
      sport: 'rowing' as const,
      rank: r.rank,
      athlete: r.athlete,
      club: r.club,
      badge: r.division,
      primaryStat: r.splitTime,
      telemetryLine: `${r.cadenceSpm} spm · ${r.powerW} W · ${r.speedKmh} km/h`,
      aiScore: r.aiScore,
      delta: r.delta,
      isLocal: r.isLocal,
    }));
    const sailingEntries = mergedSailingLeaderboard.slice(0, 5).map((s) => ({
      id: s.id,
      sport: 'sailing' as const,
      rank: s.rank,
      athlete: s.athlete,
      club: s.club,
      badge: s.sailNumber,
      primaryStat: `${s.regattaPoints} pts`,
      telemetryLine: `${s.avgSpeedKts} ${speedUnit} · ${s.sailAngleDeg}° · ${s.stabilityPct}%`,
      aiScore: s.aiScore,
      delta: s.delta,
      isLocal: s.isLocal,
    }));

    return [...rowingEntries, ...sailingEntries].sort(
      (a, b) => b.aiScore - a.aiScore
    );
  }, [data, speedUnit, mergedRowingLeaderboard, mergedSailingLeaderboard]);

  const filterTabs: { id: DisciplineFilter; label: string }[] = [
    { id: 'all', label: t.metrics.tabs.all },
    { id: 'rowing', label: t.metrics.tabs.rowing },
    { id: 'sailing', label: t.metrics.tabs.sailing },
  ];

  const trendTitle =
    filter === 'rowing'
      ? t.metrics.charts.rowingTrendTitle
      : filter === 'sailing'
      ? t.metrics.charts.sailingTrendTitle
      : t.metrics.charts.allTrendTitle;

  const trendSubtitle =
    filter === 'rowing'
      ? t.metrics.charts.rowingTrendSubtitle
      : filter === 'sailing'
      ? t.metrics.charts.sailingTrendSubtitle
      : t.metrics.charts.allTrendSubtitle;

  const comparisonSubtitle =
    filter === 'rowing'
      ? t.metrics.charts.comparisonSubtitleRowing
      : filter === 'sailing'
      ? t.metrics.charts.comparisonSubtitleSailing
      : t.metrics.charts.comparisonSubtitleAll;

  const tableTitle =
    filter === 'rowing'
      ? t.metrics.table.titleRowing
      : filter === 'sailing'
      ? t.metrics.table.titleSailing
      : t.metrics.table.titleAll;

  return (
    <section
      id="metrics"
      aria-label={t.metrics.eyebrow}
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header & Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF]">
                {t.metrics.eyebrow}
              </p>
              <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-white/12 bg-[#0D0E1B] text-slate-400">
                {t.metrics.simulatedTag}
              </span>
              {isSynced && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded border border-[#24D9FF]/50 bg-[#24D9FF]/12 text-[#24D9FF]">
                  <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
                  <span>{t.metrics.syncingBadge}</span>
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.metrics.title}
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl">
              {t.metrics.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label={t.metrics.eyebrow}
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
            >
              {filterTabs.map((tab) => {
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
                        ? 'bg-[#8D3CFF] text-white shadow-sm'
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
              onClick={() => {
                triggerHaptic('tap');
                fetchMetrics(true);
              }}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium uppercase tracking-wider text-slate-200 hover:text-white rounded-xl border border-white/12 bg-[#0D0E1B] hover:border-[#24D9FF]/50 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#24D9FF] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {isRefreshing
                  ? t.metrics.refreshing
                  : t.metrics.refreshButton}
              </span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="rounded-2xl border border-white/10 bg-[#0D0E1B] p-10 text-center">
            <Activity className="w-6 h-6 text-[#24D9FF] mx-auto mb-3" />
            <p className="text-sm text-slate-300 font-mono">
              {t.metrics.loadingText}
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="rounded-2xl border border-rose-500/30 bg-[#0D0E1B] p-8 text-center">
            <p className="text-sm text-rose-300">{t.metrics.errorText}</p>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                fetchMetrics(false);
              }}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors cursor-pointer"
            >
              {t.metrics.retryButton}
            </button>
          </div>
        )}

        {/* Main Metrics Content */}
        {!isLoading && !error && data && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* 4 KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-xl border border-white/10 bg-[#0D0E1B] ${syncPulseClass}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t.metrics.kpis.sessions}</span>
                  <Activity className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  {(data.summary.trackedSessions + localSessions.length).toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {localSessions.length > 0
                    ? `${data.seasonTag} · +${localSessions.length} local`
                    : data.seasonTag}
                </p>
              </div>

              <div className={`p-5 rounded-xl border border-white/10 bg-[#0D0E1B] ${syncPulseClass}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t.metrics.kpis.avgPower}</span>
                  <Waves className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#24D9FF]">
                  {data.summary.avgRowingPowerW}{' '}
                  <span className="text-sm font-medium text-slate-300">W</span>
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {data.summary.activeRowers} RowMotion athletes
                </p>
              </div>

              <div className={`p-5 rounded-xl border border-white/10 bg-[#0D0E1B] ${syncPulseClass}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t.metrics.kpis.avgSailSpeed}</span>
                  <Anchor className="w-4 h-4 text-[#8D3CFF]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  {data.summary.avgSailingSpeedKts}{' '}
                  <span className="text-sm font-medium text-[#A96BFF]">
                    {speedUnit}
                  </span>
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {data.summary.activeSailors} ILCA competitors
                </p>
              </div>

              <div className={`p-5 rounded-xl border border-white/10 bg-[#0D0E1B] ${syncPulseClass}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t.metrics.kpis.stability}</span>
                  <BarChart3 className="w-4 h-4 text-[#FF6B1A]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  {data.summary.avgStabilityPct}%
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  MediaPipe CV · 2000m Sync
                </p>
              </div>
            </div>

            {/* Dual Recharts Visualization Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary Trend Chart (7 cols) */}
              <div className={`lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 ${syncPulseClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                      {trendTitle}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {trendSubtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] font-mono">
                    <span className="flex items-center gap-1.5 text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" />
                      {filter === 'rowing'
                        ? t.metrics.charts.topPowerLabel
                        : filter === 'sailing'
                        ? t.metrics.charts.topSpeedLabel
                        : t.metrics.charts.rowingIndexLabel}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#8D3CFF]" />
                      {filter === 'rowing'
                        ? t.metrics.charts.avgPowerLabel
                        : filter === 'sailing'
                        ? t.metrics.charts.avgSpeedLabel
                        : t.metrics.charts.sailingIndexLabel}
                    </span>
                  </div>
                </div>

                <div className="w-full h-[280px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    {filter === 'rowing' ? (
                      <AreaChart
                        data={data.rowing.trends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8D3CFF" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#8D3CFF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                          domain={[240, 380]}
                        />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="topPowerW"
                          name={t.metrics.charts.topPowerLabel}
                          stroke="#24D9FF"
                          strokeWidth={2.4}
                          fill={`url(#${cyanGradId})`}
                        />
                        <Area
                          type="monotone"
                          dataKey="avgPowerW"
                          name={t.metrics.charts.avgPowerLabel}
                          stroke="#8D3CFF"
                          strokeWidth={2}
                          fill={`url(#${purpleGradId})`}
                        />
                      </AreaChart>
                    ) : filter === 'sailing' ? (
                      <AreaChart
                        data={data.sailing.trends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8D3CFF" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#8D3CFF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                          domain={[8, 15]}
                        />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="topSpeedKts"
                          name={t.metrics.charts.topSpeedLabel}
                          stroke="#24D9FF"
                          strokeWidth={2.4}
                          fill={`url(#${cyanGradId})`}
                        />
                        <Area
                          type="monotone"
                          dataKey="avgSpeedKts"
                          name={t.metrics.charts.avgSpeedLabel}
                          stroke="#8D3CFF"
                          strokeWidth={2}
                          fill={`url(#${purpleGradId})`}
                        />
                      </AreaChart>
                    ) : (
                      <AreaChart
                        data={data.combinedTrends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8D3CFF" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#8D3CFF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                          domain={[75, 96]}
                        />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="rowingScore"
                          name={t.metrics.charts.rowingIndexLabel}
                          stroke="#24D9FF"
                          strokeWidth={2.4}
                          fill={`url(#${cyanGradId})`}
                        />
                        <Area
                          type="monotone"
                          dataKey="sailingScore"
                          name={t.metrics.charts.sailingIndexLabel}
                          stroke="#8D3CFF"
                          strokeWidth={2.2}
                          fill={`url(#${purpleGradId})`}
                        />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Secondary Comparison Bar Chart (5 cols) */}
              <div className={`lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 ${syncPulseClass}`}>
                <div className="mb-6">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                    {t.metrics.charts.comparisonTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {comparisonSubtitle}
                  </p>
                </div>

                <div className="w-full h-[280px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={barChartData}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="rgba(255,255,255,0.06)"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        stroke="#64748B"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        domain={filter === 'rowing' ? [0, 400] : [60, 100]}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={118}
                        stroke="#CBD5E1"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar
                        dataKey={
                          filter === 'rowing' ? 'primaryMetric' : 'aiScore'
                        }
                        name={
                          filter === 'rowing'
                            ? t.metrics.charts.topPowerLabel
                            : t.metrics.charts.aiScoreLabel
                        }
                        fill="#24D9FF"
                        radius={[0, 4, 4, 0]}
                        barSize={14}
                      />
                      {filter === 'sailing' && (
                        <Bar
                          dataKey="primaryMetric"
                          name={t.metrics.charts.stabilityLabel}
                          fill="#8D3CFF"
                          radius={[0, 4, 4, 0]}
                          barSize={10}
                        />
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Fetched Athlete Leaderboard Table */}
            <div className={`rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden ${syncPulseClass}`}>
              <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-[#0B0C18]">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
                    {tableTitle}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {localSessions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        clearSavedSessions();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {language === 'fr'
                          ? `Effacer (${localSessions.length})`
                          : `Clear local (${localSessions.length})`}
                      </span>
                    </button>
                  )}
                  {filter !== 'sailing' && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        onSelectApp('rowmotion-ai');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#24D9FF] border border-[#24D9FF]/30 rounded-lg hover:bg-[#24D9FF]/10 transition-colors cursor-pointer"
                    >
                      <span>{t.metrics.table.launchRowing}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {filter !== 'rowing' && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        onSelectApp('sailmotion-ai');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A96BFF] border border-[#8D3CFF]/40 rounded-lg hover:bg-[#8D3CFF]/15 transition-colors cursor-pointer"
                    >
                      <span>{t.metrics.table.launchSailing}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-[#070710]/70">
                      <th className="py-3.5 px-5">{t.metrics.table.rankCol}</th>
                      <th className="py-3.5 px-5">{t.metrics.table.athleteCol}</th>
                      <th className="py-3.5 px-5">{t.metrics.table.classCol}</th>
                      <th className="py-3.5 px-5">
                        {filter === 'sailing'
                          ? t.metrics.table.primaryColSailing
                          : filter === 'rowing'
                          ? t.metrics.table.primaryColRowing
                          : `${t.metrics.table.primaryColRowing} / ${t.metrics.table.primaryColSailing}`}
                      </th>
                      <th className="py-3.5 px-5">
                        {filter === 'sailing'
                          ? t.metrics.table.telemetryColSailing
                          : t.metrics.table.telemetryColRowing}
                      </th>
                      <th className="py-3.5 px-5">{t.metrics.table.scoreCol}</th>
                      <th className="py-3.5 px-5 text-right">{t.metrics.table.deltaCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-sm">
                    {filter === 'rowing' &&
                      mergedRowingLeaderboard.map((row) => (
                        <tr
                          key={row.id}
                          className="hover:bg-white/[0.025] transition-colors"
                        >
                          <td className="py-3.5 px-5 font-mono font-bold tabular-nums text-[#24D9FF]">
                            #{String(row.rank).padStart(2, '0')}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-white">{row.athlete}</p>
                            <p className="text-xs text-slate-400">{row.club}</p>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-300">
                            {row.division}
                          </td>
                          <td className="py-3.5 px-5 font-mono font-semibold tabular-nums text-white">
                            {row.splitTime}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs tabular-nums text-slate-300">
                            {row.cadenceSpm} spm ·{' '}
                            <span className="text-[#24D9FF]">{row.powerW} W</span> ·{' '}
                            {row.speedKmh} km/h
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-[#24D9FF]"
                                  style={{ width: `${row.aiScore}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-semibold tabular-nums text-white">
                                {row.aiScore}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold tabular-nums text-emerald-400">
                            {row.delta}
                          </td>
                        </tr>
                      ))}

                    {filter === 'sailing' &&
                      mergedSailingLeaderboard.map((sail) => (
                        <tr
                          key={sail.id}
                          className="hover:bg-white/[0.025] transition-colors"
                        >
                          <td className="py-3.5 px-5 font-mono font-bold tabular-nums text-[#A96BFF]">
                            #{String(sail.rank).padStart(2, '0')}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-white">{sail.athlete}</p>
                            <p className="text-xs text-slate-400">{sail.club}</p>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-300">
                            {sail.sailNumber}
                          </td>
                          <td className="py-3.5 px-5 font-mono font-semibold tabular-nums text-white">
                            {sail.regattaPoints} pts
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs tabular-nums text-slate-300">
                            <span className="text-[#24D9FF]">
                              {sail.avgSpeedKts} {speedUnit}
                            </span>{' '}
                            · {sail.sailAngleDeg}° · {sail.stabilityPct}%
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-[#8D3CFF]"
                                  style={{ width: `${sail.aiScore}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-semibold tabular-nums text-white">
                                {sail.aiScore}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold tabular-nums text-emerald-400">
                            {sail.delta}
                          </td>
                        </tr>
                      ))}

                    {filter === 'all' &&
                      combinedLeaderboard.map((item, idx) => (
                        <tr
                          key={item.id}
                          className="hover:bg-white/[0.025] transition-colors"
                        >
                          <td
                            className={`py-3.5 px-5 font-mono font-bold tabular-nums ${
                              item.sport === 'rowing'
                                ? 'text-[#24D9FF]'
                                : 'text-[#A96BFF]'
                            }`}
                          >
                            #{String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-white">
                              {item.athlete}
                            </p>
                            <p className="text-xs text-slate-400">{item.club}</p>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-300">
                            {item.badge}
                          </td>
                          <td className="py-3.5 px-5 font-mono font-semibold tabular-nums text-white">
                            {item.primaryStat}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs tabular-nums text-slate-300">
                            {item.telemetryLine}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className={`h-full ${
                                    item.sport === 'rowing'
                                      ? 'bg-[#24D9FF]'
                                      : 'bg-[#8D3CFF]'
                                  }`}
                                  style={{ width: `${item.aiScore}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-semibold tabular-nums text-white">
                                {item.aiScore}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold tabular-nums text-emerald-400">
                            {item.delta}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
