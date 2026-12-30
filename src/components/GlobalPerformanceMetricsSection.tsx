import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  Activity,
  Anchor,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  CircleDot,
  Download,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
  Users,
  Waves,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePerformanceSync } from '../context/PerformanceSyncContext';
import { useLanguage } from '../i18n/LanguageContext';
import { logAnalyticsEvent } from '../lib/firebase';
import {
  BasketballLeader,
  DisciplineFilter,
  GlobalMetricsPayload,
  LeaderboardView,
  RowingLeader,
  SailingLeader,
  SortDirection,
  SortField,
  SPORT_ACCENTS,
  TeamStanding,
  UnifiedAthleteRow,
} from '../types/metrics';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';
import {
  clearSavedSessions,
  getSavedSessions,
  SESSIONS_UPDATED_EVENT,
  StoredAthleteSession,
} from '../utils/storage';
import { AthleteComparePanel } from './AthleteComparePanel';
import { PartnerClubComparePanel } from './PartnerClubComparePanel';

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
  const isFr = language === 'fr';
  const { isSynced } = usePerformanceSync();
  const syncPulseClass = isSynced ? 'perf-sync-active' : '';
  const cyanGradId = useId();
  const orangeGradId = useId();
  const purpleGradId = useId();

  const [filter, setFilter] = useState<DisciplineFilter>('all');
  const [view, setView] = useState<LeaderboardView>('athletes');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('aiScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);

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
      const cacheBust = isManualRefresh ? `?v=2&t=${Date.now()}` : '?v=2';
      const response = await fetch(
        `/data/global-performance-metrics.json${cacheBust}`,
        {
          headers: { Accept: 'application/json' },
          cache: isManualRefresh ? 'no-store' : 'no-cache',
        }
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload: Partial<GlobalMetricsPayload> = await response.json();
      setData({
        updatedAt: payload.updatedAt ?? new Date().toISOString(),
        seasonTag: payload.seasonTag ?? '2026 BENCHMARK',
        summary: {
          trackedSessions: payload.summary?.trackedSessions ?? 0,
          activeRowers: payload.summary?.activeRowers ?? 0,
          activeBasketballPlayers: payload.summary?.activeBasketballPlayers ?? 0,
          activeSailors: payload.summary?.activeSailors ?? 0,
          avgRowingPowerW: payload.summary?.avgRowingPowerW ?? 0,
          avgShotAccuracyPct: payload.summary?.avgShotAccuracyPct ?? 0,
          avgSailingSpeedKts: payload.summary?.avgSailingSpeedKts ?? 0,
          avgStabilityPct: payload.summary?.avgStabilityPct ?? 0,
        },
        combinedTrends: Array.isArray(payload.combinedTrends) ? payload.combinedTrends : [],
        rowing: {
          trends: Array.isArray(payload.rowing?.trends) ? payload.rowing.trends : [],
          leaderboard: Array.isArray(payload.rowing?.leaderboard)
            ? payload.rowing.leaderboard
            : [],
        },
        basketball: {
          trends: Array.isArray(payload.basketball?.trends) ? payload.basketball.trends : [],
          leaderboard: Array.isArray(payload.basketball?.leaderboard)
            ? payload.basketball.leaderboard
            : [],
        },
        sailing: {
          trends: Array.isArray(payload.sailing?.trends) ? payload.sailing.trends : [],
          leaderboard: Array.isArray(payload.sailing?.leaderboard)
            ? payload.sailing.leaderboard
            : [],
        },
      });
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

  const speedUnit = isFr ? 'nds' : 'kts';

  // Merge local sessions across all three sports with safe defaults for any cached schema
  const mergedRowing = useMemo<RowingLeader[]>(() => {
    if (!data) return [];
    const base: RowingLeader[] = (data.rowing?.leaderboard ?? []).map((item) => ({
      ...item,
      team: item.team || item.club || 'MOTION AI Team',
      deltaValue: typeof item.deltaValue === 'number' ? item.deltaValue : 0,
      radar: item.radar ?? {
        power: Math.min(99, Math.max(62, Math.round((item.powerW ?? 300) / 3.8))),
        speed: Math.min(99, Math.max(62, Math.round((item.speedKmh ?? 18) * 4.7))),
        consistency: Math.min(99, Math.max(65, Math.round(item.aiScore - 1))),
        technique: Math.min(99, Math.max(65, Math.round(item.aiScore))),
        efficiency: Math.min(99, Math.max(65, Math.round(item.aiScore))),
      },
    }));
    const custom: RowingLeader[] = localSessions
      .filter((s) => s.sport === 'Rowing')
      .map((s) => {
        const power = s.powerW ?? 290;
        const speed = s.speedKmh ?? 16.5;
        return {
          rank: 0,
          id: s.id,
          athlete: s.athlete,
          club: s.club,
          team: s.club || 'Local Squad',
          division: 'LOCAL · 2000m',
          splitTime: s.splitTime ?? s.primaryStat,
          cadenceSpm: s.cadenceSpm ?? 32,
          powerW: power,
          speedKmh: speed,
          aiScore: s.aiScore,
          delta: 'NEW',
          deltaValue: 0,
          radar: {
            power: Math.min(99, Math.max(62, Math.round(power / 3.8))),
            speed: Math.min(99, Math.max(62, Math.round(speed * 4.7))),
            consistency: Math.min(99, Math.max(65, Math.round(s.aiScore - 1))),
            technique: Math.min(99, Math.max(65, Math.round(s.aiScore))),
            efficiency: Math.min(99, Math.max(65, Math.round(s.aiScore))),
          },
          isLocal: true,
        };
      });
    return [...custom, ...base]
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [data, localSessions]);

  const mergedBasketball = useMemo<BasketballLeader[]>(() => {
    if (!data) return [];
    const base: BasketballLeader[] = (data.basketball?.leaderboard ?? []).map((item) => ({
      ...item,
      team: item.team || item.club || 'MOTION AI Team',
      deltaValue: typeof item.deltaValue === 'number' ? item.deltaValue : 0,
      radar: item.radar ?? {
        power: Math.min(99, Math.max(64, Math.round(item.aiScore - 3))),
        speed: Math.min(99, Math.max(64, Math.round(item.aiScore))),
        consistency: Math.min(99, Math.max(65, Math.round(item.consistencyPct ?? 88))),
        technique: Math.min(99, Math.max(65, Math.round(item.shotAccuracyPct + 20))),
        efficiency: Math.min(99, Math.max(65, Math.round(item.aiScore))),
      },
    }));
    const custom: BasketballLeader[] = localSessions
      .filter((s) => s.sport === 'Basketball')
      .map((s) => {
        const acc = s.shotAccuracyPct ?? 68;
        return {
          rank: 0,
          id: s.id,
          athlete: s.athlete,
          club: s.club,
          team: s.club || 'Local Squad',
          position: `LOCAL · ${s.format ?? '3v3'}`,
          shotAccuracyPct: acc,
          releaseAngleDeg: 48.0,
          releaseSpeedS: 0.66,
          consistencyPct: Math.min(96, Math.round(acc + 18)),
          attempts: 60,
          aiScore: s.aiScore,
          delta: 'NEW',
          deltaValue: 0,
          radar: {
            power: Math.min(99, Math.max(64, Math.round(s.aiScore - 3))),
            speed: Math.min(99, Math.max(64, Math.round(s.aiScore))),
            consistency: Math.min(99, Math.max(65, Math.round(acc + 18))),
            technique: Math.min(99, Math.max(65, Math.round(acc + 20))),
            efficiency: Math.min(99, Math.max(65, Math.round(s.aiScore))),
          },
          isLocal: true,
        };
      });
    return [...custom, ...base]
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [data, localSessions]);

  const mergedSailing = useMemo<SailingLeader[]>(() => {
    if (!data) return [];
    const base: SailingLeader[] = (data.sailing?.leaderboard ?? []).map((item) => ({
      ...item,
      team: item.team || item.club || 'MOTION AI Team',
      deltaValue: typeof item.deltaValue === 'number' ? item.deltaValue : 0,
      radar: item.radar ?? {
        power: Math.min(99, Math.max(62, Math.round(item.aiScore - 4))),
        speed: Math.min(99, Math.max(62, Math.round((item.avgSpeedKts ?? 11) * 7.1))),
        consistency: Math.min(99, Math.max(64, Math.round(item.stabilityPct ?? 86))),
        technique: Math.min(99, Math.max(65, Math.round(item.aiScore))),
        efficiency: Math.min(99, Math.max(65, Math.round(item.aiScore))),
      },
    }));
    const custom: SailingLeader[] = localSessions
      .filter((s) => s.sport === 'Sailing')
      .map((s) => {
        const speed = s.avgSpeedKts ?? 11.4;
        const stab = s.stabilityPct ?? 88;
        return {
          rank: 0,
          id: s.id,
          athlete: s.athlete,
          club: s.club,
          team: s.club || 'Local Squad',
          sailNumber: 'LOCAL',
          regattaPoints: s.regattaPoints ?? 6,
          avgSpeedKts: speed,
          sailAngleDeg: s.sailAngleDeg ?? 31,
          stabilityPct: stab,
          aiScore: s.aiScore,
          delta: 'NEW',
          deltaValue: 0,
          radar: {
            power: Math.min(99, Math.max(62, Math.round(s.aiScore - 4))),
            speed: Math.min(99, Math.max(62, Math.round(speed * 7.1))),
            consistency: Math.min(99, Math.max(64, Math.round(stab))),
            technique: Math.min(99, Math.max(65, Math.round(s.aiScore))),
            efficiency: Math.min(99, Math.max(65, Math.round(s.aiScore))),
          },
          isLocal: true,
        };
      });
    return [...custom, ...base]
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [data, localSessions]);

  // Unified flat list of all athletes across Rowing, Basketball, and Sailing
  const allAthletes = useMemo<UnifiedAthleteRow[]>(() => {
    const rows: UnifiedAthleteRow[] = [
      ...mergedRowing.map((r) => ({
        id: r.id,
        sport: 'rowing' as const,
        sportLabel: t.metrics.tabs.rowing,
        rank: r.rank,
        athlete: r.athlete,
        club: r.club,
        team: r.team,
        badge: r.division,
        primaryStat: r.splitTime,
        telemetryLine: `${r.cadenceSpm} spm · ${r.powerW} W · ${r.speedKmh} km/h`,
        aiScore: r.aiScore,
        delta: r.delta,
        deltaValue: r.deltaValue,
        radar: r.radar,
        isLocal: r.isLocal,
      })),
      ...mergedBasketball.map((b) => ({
        id: b.id,
        sport: 'basketball' as const,
        sportLabel: t.metrics.tabs.basketball,
        rank: b.rank,
        athlete: b.athlete,
        club: b.club,
        team: b.team,
        badge: b.position,
        primaryStat: `${b.shotAccuracyPct.toFixed(1)}%`,
        telemetryLine: `${b.releaseAngleDeg}° · ${b.releaseSpeedS}s · ${b.consistencyPct.toFixed(1)}%`,
        aiScore: b.aiScore,
        delta: b.delta,
        deltaValue: b.deltaValue,
        radar: b.radar,
        isLocal: b.isLocal,
      })),
      ...mergedSailing.map((s) => ({
        id: s.id,
        sport: 'sailing' as const,
        sportLabel: t.metrics.tabs.sailing,
        rank: s.rank,
        athlete: s.athlete,
        club: s.club,
        team: s.team,
        badge: s.sailNumber,
        primaryStat: `${s.regattaPoints} pts`,
        telemetryLine: `${s.avgSpeedKts} ${speedUnit} · ${s.sailAngleDeg}° · ${s.stabilityPct}%`,
        aiScore: s.aiScore,
        delta: s.delta,
        deltaValue: s.deltaValue,
        radar: s.radar,
        isLocal: s.isLocal,
      })),
    ];

    return rows
      .sort((a, b) => b.aiScore - a.aiScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [mergedRowing, mergedBasketball, mergedSailing, speedUnit, t.metrics.tabs]);

  // Aggregate cross-sport teams dynamically
  const teamStandings = useMemo<TeamStanding[]>(() => {
    const groups = new Map<
      string,
      {
        rowing: number[];
        basketball: number[];
        sailing: number[];
        all: UnifiedAthleteRow[];
        hasLocal: boolean;
      }
    >();

    for (const athlete of allAthletes) {
      const key = athlete.team;
      const existing = groups.get(key) ?? {
        rowing: [],
        basketball: [],
        sailing: [],
        all: [],
        hasLocal: false,
      };
      existing[athlete.sport].push(athlete.aiScore);
      existing.all.push(athlete);
      if (athlete.isLocal) existing.hasLocal = true;
      groups.set(key, existing);
    }

    const avg = (nums: number[]) =>
      nums.length === 0
        ? null
        : Number((nums.reduce((sum, n) => sum + n, 0) / nums.length).toFixed(1));

    const standings: TeamStanding[] = Array.from(groups.entries()).map(
      ([team, group]) => {
        const sortedMembers = [...group.all].sort((a, b) => b.aiScore - a.aiScore);
        const combinedScore = avg(group.all.map((m) => m.aiScore)) ?? 0;
        return {
          rank: 0,
          team,
          memberCount: group.all.length,
          rowingAvg: avg(group.rowing),
          basketballAvg: avg(group.basketball),
          sailingAvg: avg(group.sailing),
          combinedScore,
          topAthlete: sortedMembers[0]?.athlete ?? '—',
          topSport: sortedMembers[0]?.sport ?? 'rowing',
          hasLocal: group.hasLocal,
        };
      }
    );

    return standings
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [allAthletes]);

  const availableTeams = useMemo(
    () => teamStandings.map((item) => item.team),
    [teamStandings]
  );

  // Apply sport filter, team filter, search query, and sorting
  const filteredAthletes = useMemo<UnifiedAthleteRow[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = allAthletes.filter((row) => {
      if (filter !== 'all' && row.sport !== filter) return false;
      if (teamFilter !== 'all' && row.team !== teamFilter) return false;
      if (query) {
        const haystack = `${row.athlete} ${row.club} ${row.team} ${row.badge} ${row.sportLabel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const mult = sortDirection === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortField === 'rank') return (a.rank - b.rank) * mult;
      if (sortField === 'aiScore') return (a.aiScore - b.aiScore) * mult;
      if (sortField === 'deltaValue') return (a.deltaValue - b.deltaValue) * mult;
      if (sortField === 'athlete') return a.athlete.localeCompare(b.athlete) * mult;
      if (sortField === 'team') return a.team.localeCompare(b.team) * mult;
      return a.sport.localeCompare(b.sport) * mult;
    });
  }, [allAthletes, filter, teamFilter, searchQuery, sortField, sortDirection]);

  const filteredTeams = useMemo<TeamStanding[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    return teamStandings.filter((team) => {
      if (teamFilter !== 'all' && team.team !== teamFilter) return false;
      if (query) {
        return `${team.team} ${team.topAthlete}`.toLowerCase().includes(query);
      }
      return true;
    });
  }, [teamStandings, teamFilter, searchQuery]);

  const comparedAthletes = useMemo<UnifiedAthleteRow[]>(
    () =>
      selectedCompareIds
        .map((id) => allAthletes.find((item) => item.id === id))
        .filter((item): item is UnifiedAthleteRow => Boolean(item)),
    [selectedCompareIds, allAthletes]
  );

  // Separate strongly-typed bar chart datasets for Team vs Athlete views
  const teamBarChartData = useMemo(
    () =>
      filteredTeams.slice(0, 6).map((team) => ({
        name: team.team.replace(' Performance', '').replace(' Fleet', ''),
        rowing: team.rowingAvg ?? 0,
        basketball: team.basketballAvg ?? 0,
        sailing: team.sailingAvg ?? 0,
      })),
    [filteredTeams]
  );

  const athleteBarChartData = useMemo(() => {
    if (!data) return [];

    if (filter === 'rowing') {
      return mergedRowing.slice(0, 6).map((row) => ({
        name: row.athlete,
        primaryMetric: row.powerW,
        aiScore: row.aiScore,
      }));
    }

    if (filter === 'basketball') {
      return mergedBasketball.slice(0, 6).map((b) => ({
        name: b.athlete,
        primaryMetric: b.shotAccuracyPct,
        aiScore: b.aiScore,
      }));
    }

    if (filter === 'sailing') {
      return mergedSailing.slice(0, 6).map((sail) => ({
        name: sail.athlete,
        primaryMetric: sail.stabilityPct,
        aiScore: sail.aiScore,
      }));
    }

    return filteredAthletes.slice(0, 6).map((row) => ({
      name: `${row.athlete} (${row.sport === 'rowing' ? 'R' : row.sport === 'basketball' ? 'B' : 'S'})`,
      primaryMetric: row.aiScore,
      aiScore: row.aiScore,
    }));
  }, [data, filter, filteredAthletes, mergedRowing, mergedBasketball, mergedSailing]);

  const handleSort = (field: SortField) => {
    triggerHaptic('soft');
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'rank' || field === 'athlete' || field === 'team' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-500" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#24D9FF]" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#24D9FF]" aria-hidden="true" />
    );
  };

  const toggleCompare = (id: string) => {
    triggerHaptic('select');
    setSelectedCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      const next = [...prev, id];
      logAnalyticsEvent('leaderboard_compare', { count: next.length });
      return next;
    });
  };

  const handleExportCsv = () => {
    triggerHaptic('success');
    if (view === 'teams') {
      downloadCsv(
        'motion-ai-team-standings.csv',
        ['Rank', 'Team', 'Members', 'RowingAvg', 'BasketballAvg', 'SailingAvg', 'CombinedIndex', 'TopAthlete'],
        filteredTeams.map((team) => [
          team.rank,
          team.team,
          team.memberCount,
          team.rowingAvg ?? '',
          team.basketballAvg ?? '',
          team.sailingAvg ?? '',
          team.combinedScore,
          team.topAthlete,
        ])
      );
      return;
    }

    downloadCsv(
      `motion-ai-athletes-${filter}.csv`,
      ['Rank', 'Athlete', 'Sport', 'Team', 'Club', 'ClassOrRole', 'PrimaryMetric', 'Telemetry', 'AIIndex', 'Trend'],
      filteredAthletes.map((row) => [
        row.rank,
        row.athlete,
        row.sportLabel,
        row.team,
        row.club,
        row.badge,
        row.primaryStat,
        row.telemetryLine,
        row.aiScore,
        row.delta,
      ])
    );
  };

  const handleResetFilters = () => {
    triggerHaptic('soft');
    setFilter('all');
    setTeamFilter('all');
    setSearchQuery('');
    setSortField('aiScore');
    setSortDirection('desc');
  };

  const filterTabs: { id: DisciplineFilter; label: string }[] = [
    { id: 'all', label: t.metrics.tabs.all },
    { id: 'rowing', label: t.metrics.tabs.rowing },
    { id: 'basketball', label: t.metrics.tabs.basketball },
    { id: 'sailing', label: t.metrics.tabs.sailing },
  ];

  const trendTitle =
    filter === 'rowing'
      ? t.metrics.charts.rowingTrendTitle
      : filter === 'basketball'
      ? t.metrics.charts.basketballTrendTitle
      : filter === 'sailing'
      ? t.metrics.charts.sailingTrendTitle
      : t.metrics.charts.allTrendTitle;

  const trendSubtitle =
    filter === 'rowing'
      ? t.metrics.charts.rowingTrendSubtitle
      : filter === 'basketball'
      ? t.metrics.charts.basketballTrendSubtitle
      : filter === 'sailing'
      ? t.metrics.charts.sailingTrendSubtitle
      : t.metrics.charts.allTrendSubtitle;

  const comparisonTitle =
    view === 'teams' ? t.metrics.charts.comparisonTitleTeams : t.metrics.charts.comparisonTitle;

  const comparisonSubtitle =
    view === 'teams'
      ? t.metrics.charts.comparisonSubtitleTeams
      : filter === 'rowing'
      ? t.metrics.charts.comparisonSubtitleRowing
      : filter === 'basketball'
      ? t.metrics.charts.comparisonSubtitleBasketball
      : filter === 'sailing'
      ? t.metrics.charts.comparisonSubtitleSailing
      : t.metrics.charts.comparisonSubtitleAll;

  const tableTitle =
    view === 'teams'
      ? t.metrics.table.titleTeams
      : filter === 'rowing'
      ? t.metrics.table.titleRowing
      : filter === 'basketball'
      ? t.metrics.table.titleBasketball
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
        {/* Section Header & Primary Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.metrics.eyebrow}
              <span className="text-slate-600 mx-2" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400 font-normal">{t.metrics.simulatedTag}</span>
              {isSynced && (
                <>
                  <span className="text-slate-600 mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#24D9FF]">{t.metrics.syncingBadge}</span>
                </>
              )}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.metrics.title}
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl">
              {t.metrics.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {/* Athletes / Teams Switcher */}
            <div
              role="tablist"
              aria-label={isFr ? 'Vue du classement' : 'Leaderboard view'}
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === 'athletes'}
                onClick={() => {
                  triggerHaptic('select');
                  setView('athletes');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === 'athletes'
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.metrics.views.athletes}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === 'teams'}
                onClick={() => {
                  triggerHaptic('select');
                  setView('teams');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === 'teams'
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.metrics.views.teams}</span>
              </button>
            </div>

            {/* Refresh Feed */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                fetchMetrics(true);
              }}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:text-white rounded-xl border border-white/12 bg-[#0D0E1B] hover:border-[#24D9FF]/50 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#24D9FF] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {isRefreshing ? t.metrics.refreshing : t.metrics.refreshButton}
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

        {/* Main Content */}
        {!isLoading && !error && data && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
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
                    : `${teamStandings.length} ${isFr ? 'équipes actives' : 'active teams'}`}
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
                  <span>{t.metrics.kpis.avgShotAccuracy}</span>
                  <CircleDot className="w-4 h-4 text-[#FF6B1A]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#FF6B1A]">
                  {data.summary.avgShotAccuracyPct}%
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {data.summary.activeBasketballPlayers} BasketMotion players
                </p>
              </div>

              <div className={`p-5 rounded-xl border border-white/10 bg-[#0D0E1B] ${syncPulseClass}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t.metrics.kpis.avgSailSpeed}</span>
                  <Anchor className="w-4 h-4 text-[#A96BFF]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                  {data.summary.avgSailingSpeedKts}{' '}
                  <span className="text-sm font-medium text-[#A96BFF]">
                    {speedUnit}
                  </span>
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  {data.summary.activeSailors} ILCA · {data.summary.avgStabilityPct}%
                </p>
              </div>
            </div>

            {/* Dual Recharts Visualization Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary Trend Chart */}
              <div className={`lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 ${syncPulseClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                      {trendTitle}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{trendSubtitle}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                    {filter === 'all' ? (
                      <>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" />
                          {t.metrics.tabs.rowing}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#FF6B1A]" />
                          {t.metrics.tabs.basketball}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#A96BFF]" />
                          {t.metrics.tabs.sailing}
                        </span>
                      </>
                    ) : filter === 'rowing' ? (
                      <>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" />
                          {t.metrics.charts.topPowerLabel}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#8D3CFF]" />
                          {t.metrics.charts.avgPowerLabel}
                        </span>
                      </>
                    ) : filter === 'basketball' ? (
                      <>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#FF6B1A]" />
                          {t.metrics.charts.topAccuracyLabel}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" />
                          {t.metrics.charts.avgAccuracyLabel}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#A96BFF]" />
                          {t.metrics.charts.topSpeedLabel}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" />
                          {t.metrics.charts.avgSpeedLabel}
                        </span>
                      </>
                    )}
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
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8D3CFF" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#8D3CFF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="period" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[240, 380]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="topPowerW" name={t.metrics.charts.topPowerLabel} stroke="#24D9FF" strokeWidth={2.4} fill={`url(#${cyanGradId})`} />
                        <Area type="monotone" dataKey="avgPowerW" name={t.metrics.charts.avgPowerLabel} stroke="#8D3CFF" strokeWidth={2} fill={`url(#${purpleGradId})`} />
                      </AreaChart>
                    ) : filter === 'basketball' ? (
                      <AreaChart
                        data={data.basketball.trends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={orangeGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF6B1A" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#FF6B1A" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="period" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[52, 82]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="topAccuracyPct" name={t.metrics.charts.topAccuracyLabel} stroke="#FF6B1A" strokeWidth={2.4} fill={`url(#${orangeGradId})`} />
                        <Area type="monotone" dataKey="avgAccuracyPct" name={t.metrics.charts.avgAccuracyLabel} stroke="#24D9FF" strokeWidth={2} fill={`url(#${cyanGradId})`} />
                      </AreaChart>
                    ) : filter === 'sailing' ? (
                      <AreaChart
                        data={data.sailing.trends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A96BFF" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#A96BFF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="period" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[8, 15]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="topSpeedKts" name={t.metrics.charts.topSpeedLabel} stroke="#A96BFF" strokeWidth={2.4} fill={`url(#${purpleGradId})`} />
                        <Area type="monotone" dataKey="avgSpeedKts" name={t.metrics.charts.avgSpeedLabel} stroke="#24D9FF" strokeWidth={2} fill={`url(#${cyanGradId})`} />
                      </AreaChart>
                    ) : (
                      <AreaChart
                        data={data.combinedTrends}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#24D9FF" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#24D9FF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={orangeGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF6B1A" stopOpacity={0.18} />
                            <stop offset="95%" stopColor="#FF6B1A" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id={purpleGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A96BFF" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#A96BFF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="period" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[75, 96]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="rowingScore" name={t.metrics.charts.rowingIndexLabel} stroke="#24D9FF" strokeWidth={2.3} fill={`url(#${cyanGradId})`} />
                        <Area type="monotone" dataKey="basketballScore" name={t.metrics.charts.basketballIndexLabel} stroke="#FF6B1A" strokeWidth={2.2} fill={`url(#${orangeGradId})`} />
                        <Area type="monotone" dataKey="sailingScore" name={t.metrics.charts.sailingIndexLabel} stroke="#A96BFF" strokeWidth={2.2} fill={`url(#${purpleGradId})`} />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Secondary Comparison Bar Chart */}
              <div className={`lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 ${syncPulseClass}`}>
                <div className="mb-6">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                    {comparisonTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">{comparisonSubtitle}</p>
                </div>

                <div className="w-full h-[280px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    {view === 'teams' ? (
                      <BarChart
                        data={teamBarChartData}
                        margin={{ top: 4, right: 8, left: -16, bottom: 16 }}
                      >
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis
                          dataKey="name"
                          stroke="#CBD5E1"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                          interval={0}
                          angle={-18}
                          textAnchor="end"
                        />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[80, 100]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Bar dataKey="rowing" name={t.metrics.tabs.rowing} fill="#24D9FF" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="basketball" name={t.metrics.tabs.basketball} fill="#FF6B1A" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="sailing" name={t.metrics.tabs.sailing} fill="#A96BFF" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    ) : (
                      <BarChart
                        data={athleteBarChartData}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                      >
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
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
                          dataKey={filter === 'rowing' ? 'primaryMetric' : 'aiScore'}
                          name={
                            filter === 'rowing'
                              ? t.metrics.charts.topPowerLabel
                              : t.metrics.charts.aiScoreLabel
                          }
                          fill={
                            filter === 'basketball'
                              ? '#FF6B1A'
                              : filter === 'sailing'
                              ? '#A96BFF'
                              : '#24D9FF'
                          }
                          radius={[0, 4, 4, 0]}
                          barSize={14}
                        />
                        {filter === 'basketball' && (
                          <Bar
                            dataKey="primaryMetric"
                            name={t.metrics.table.primaryColBasketball}
                            fill="#24D9FF"
                            radius={[0, 4, 4, 0]}
                            barSize={10}
                          />
                        )}
                        {filter === 'sailing' && (
                          <Bar
                            dataKey="primaryMetric"
                            name={t.metrics.charts.stabilityLabel}
                            fill="#24D9FF"
                            radius={[0, 4, 4, 0]}
                            barSize={10}
                          />
                        )}
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Side-by-Side Partner Club Telemetry Comparison */}
            <div className={syncPulseClass}>
              <PartnerClubComparePanel
                onFilterBySport={(sport) => {
                  setFilter(sport);
                  setTeamFilter('all');
                  setView('athletes');
                }}
                onSearchQuery={(query) => setSearchQuery(query)}
              />
            </div>

            {/* Interactive Head-to-Head Compare Panel */}
            {view === 'athletes' && (
              <AthleteComparePanel
                athletes={comparedAthletes}
                onRemove={(id) =>
                  setSelectedCompareIds((prev) => prev.filter((item) => item !== id))
                }
                onClear={() => setSelectedCompareIds([])}
              />
            )}

            {/* Leaderboard Container */}
            <div className={`rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden ${syncPulseClass}`}>
              {/* Table Toolbar: Title, Sport Tabs, Search, Team Select, Export */}
              <div className="px-6 py-5 border-b border-white/10 bg-[#0B0C18] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
                      {tableTitle}
                    </h3>
                    {view === 'athletes' && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        {t.metrics.table.compareHint}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {localSessions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          clearSavedSessions();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isFr
                            ? `Effacer (${localSessions.length})`
                            : `Clear local (${localSessions.length})`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 border border-white/15 rounded-lg bg-[#070710] hover:border-[#24D9FF]/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                      <span>{t.metrics.table.exportCsv}</span>
                    </button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Sport Filter Segmented Tabs */}
                  {view === 'athletes' ? (
                    <div
                      role="tablist"
                      aria-label={t.metrics.table.sportCol}
                      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#070710]"
                    >
                      {filterTabs.map((tab) => {
                        const active = filter === tab.id;
                        const activeBg =
                          tab.id === 'basketball'
                            ? 'bg-[#FF6B1A] text-white'
                            : tab.id === 'sailing'
                            ? 'bg-[#8D3CFF] text-white'
                            : 'bg-[#24D9FF] text-[#070710]';
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              triggerHaptic('select');
                              setFilter(tab.id);
                              logAnalyticsEvent('leaderboard_filter', {
                                sport: tab.id,
                                view,
                              });
                            }}
                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? activeBg
                                : 'text-slate-300 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>{filteredTeams.length} teams</span>
                      <span aria-hidden="true">·</span>
                      <span>{allAthletes.length} ranked athletes</span>
                    </div>
                  )}

                  {/* Search Input + Team Dropdown */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative">
                      <Search
                        className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.metrics.table.searchPlaceholder}
                        aria-label={t.metrics.table.searchPlaceholder}
                        className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] transition-colors"
                      />
                    </div>

                    <select
                      value={teamFilter}
                      onChange={(e) => {
                        triggerHaptic('select');
                        setTeamFilter(e.target.value);
                      }}
                      aria-label={t.metrics.table.teamCol}
                      className="px-3 py-2 text-xs text-slate-200 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF] cursor-pointer"
                    >
                      <option value="all">{t.metrics.table.allTeams}</option>
                      {availableTeams.map((team) => (
                        <option key={team} value={team}>
                          {team}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* ATHLETES VIEW */}
              {view === 'athletes' ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-[#070710]/70">
                        <th className="py-3.5 pl-5 pr-2 w-12 text-center">
                          {t.metrics.table.compareCol}
                        </th>
                        <th className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleSort('rank')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            <span>{t.metrics.table.rankCol}</span>
                            {renderSortIcon('rank')}
                          </button>
                        </th>
                        <th className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleSort('athlete')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            <span>{t.metrics.table.athleteCol}</span>
                            {renderSortIcon('athlete')}
                          </button>
                        </th>
                        <th className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleSort('team')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            <span>{t.metrics.table.teamCol}</span>
                            {renderSortIcon('team')}
                          </button>
                        </th>
                        <th className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleSort('sport')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                          >
                            <span>{t.metrics.table.sportCol}</span>
                            {renderSortIcon('sport')}
                          </button>
                        </th>
                        <th className="py-3.5 px-4 text-right">
                          {filter === 'rowing'
                            ? t.metrics.table.primaryColRowing
                            : filter === 'basketball'
                            ? t.metrics.table.primaryColBasketball
                            : filter === 'sailing'
                            ? t.metrics.table.primaryColSailing
                            : isFr
                            ? 'Métrique clé'
                            : 'Key Metric'}
                        </th>
                        <th className="py-3.5 px-4 hidden xl:table-cell">
                          {filter === 'rowing'
                            ? t.metrics.table.telemetryColRowing
                            : filter === 'basketball'
                            ? t.metrics.table.telemetryColBasketball
                            : filter === 'sailing'
                            ? t.metrics.table.telemetryColSailing
                            : isFr
                            ? 'Télémétrie'
                            : 'Telemetry'}
                        </th>
                        <th className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleSort('aiScore')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer ml-auto"
                          >
                            <span>{t.metrics.table.scoreCol}</span>
                            {renderSortIcon('aiScore')}
                          </button>
                        </th>
                        <th className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => handleSort('deltaValue')}
                            className="inline-flex items-center gap-1 hover:text-white cursor-pointer ml-auto"
                          >
                            <span>{t.metrics.table.deltaCol}</span>
                            {renderSortIcon('deltaValue')}
                          </button>
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/8 text-sm">
                      {filteredAthletes.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 px-6 text-center">
                            <p className="text-sm text-slate-400">
                              {t.metrics.table.emptyText}
                            </p>
                            <button
                              type="button"
                              onClick={handleResetFilters}
                              className="mt-4 px-4 py-2 text-xs font-semibold text-[#070710] bg-[#24D9FF] rounded-lg hover:bg-white transition-colors cursor-pointer"
                            >
                              {t.metrics.table.resetFilters}
                            </button>
                          </td>
                        </tr>
                      ) : (
                        filteredAthletes.map((item) => {
                          const isSelected = selectedCompareIds.includes(item.id);
                          const accent = SPORT_ACCENTS[item.sport];
                          return (
                            <tr
                              key={item.id}
                              className={`transition-colors ${
                                isSelected
                                  ? 'bg-white/[0.05]'
                                  : 'hover:bg-white/[0.025]'
                              }`}
                            >
                              <td className="py-3 pl-5 pr-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleCompare(item.id)}
                                  aria-label={
                                    isFr
                                      ? `Comparer ${item.athlete}`
                                      : `Compare ${item.athlete}`
                                  }
                                  className="w-4 h-4 accent-[#24D9FF] cursor-pointer"
                                />
                              </td>
                              <td
                                className="py-3 px-4 font-mono font-bold tabular-nums whitespace-nowrap"
                                style={{ color: accent }}
                              >
                                #{String(item.rank).padStart(2, '0')}
                              </td>
                              <td className="py-3 px-4 min-w-[170px]">
                                <p className="font-semibold text-white">
                                  {item.athlete}
                                  {item.isLocal && (
                                    <span className="ml-2 font-mono text-[10px] font-normal text-[#24D9FF]">
                                      local
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {item.club} · {item.badge}
                                </p>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic('select');
                                    setTeamFilter(
                                      teamFilter === item.team ? 'all' : item.team
                                    );
                                  }}
                                  className="text-xs text-slate-200 hover:text-[#24D9FF] transition-colors cursor-pointer"
                                >
                                  {item.team}
                                </button>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span
                                  className="text-xs font-medium"
                                  style={{ color: accent }}
                                >
                                  {item.sportLabel}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-white whitespace-nowrap">
                                {item.primaryStat}
                              </td>
                              <td className="py-3 px-4 hidden xl:table-cell font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap">
                                {item.telemetryLine}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-2.5">
                                  <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
                                    <div
                                      className="h-full"
                                      style={{
                                        width: `${item.aiScore}%`,
                                        backgroundColor: accent,
                                      }}
                                    />
                                  </div>
                                  <span className="font-mono text-xs font-semibold tabular-nums text-white w-9 text-right">
                                    {item.aiScore.toFixed(1)}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-5 text-right font-mono text-xs font-semibold tabular-nums text-emerald-400 whitespace-nowrap">
                                {item.delta}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* TEAMS VIEW */
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-[#070710]/70">
                        <th className="py-3.5 px-5">{t.metrics.table.rankCol}</th>
                        <th className="py-3.5 px-4">{t.metrics.table.teamCol}</th>
                        <th className="py-3.5 px-4 text-right text-[#24D9FF]">
                          {t.metrics.tabs.rowing}
                        </th>
                        <th className="py-3.5 px-4 text-right text-[#FF6B1A]">
                          {t.metrics.tabs.basketball}
                        </th>
                        <th className="py-3.5 px-4 text-right text-[#A96BFF]">
                          {t.metrics.tabs.sailing}
                        </th>
                        <th className="py-3.5 px-4">
                          {isFr ? 'Meilleur athlète' : 'Top Athlete'}
                        </th>
                        <th className="py-3.5 px-4 text-right">
                          {isFr ? 'Indice Équipe' : 'Team Index'}
                        </th>
                        <th className="py-3.5 px-5 text-right">
                          {isFr ? 'Action' : 'Action'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8 text-sm">
                      {filteredTeams.map((team) => (
                        <tr
                          key={team.team}
                          className="hover:bg-white/[0.025] transition-colors"
                        >
                          <td className="py-3.5 px-5 font-mono font-bold tabular-nums text-[#24D9FF] whitespace-nowrap">
                            #{String(team.rank).padStart(2, '0')}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-white">
                              {team.team}
                              {team.hasLocal && (
                                <span className="ml-2 font-mono text-[10px] font-normal text-[#24D9FF]">
                                  local
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-400">
                              {team.memberCount}{' '}
                              {isFr ? 'athlètes classés' : 'ranked athletes'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                            {team.rowingAvg !== null ? team.rowingAvg.toFixed(1) : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                            {team.basketballAvg !== null ? team.basketballAvg.toFixed(1) : '—'}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                            {team.sailingAvg !== null ? team.sailingAvg.toFixed(1) : '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="text-white text-xs font-medium">
                              {team.topAthlete}
                            </span>
                            <span className="text-slate-600 mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className="text-xs"
                              style={{ color: SPORT_ACCENTS[team.topSport] }}
                            >
                              {team.topSport === 'rowing'
                                ? t.metrics.tabs.rowing
                                : team.topSport === 'basketball'
                                ? t.metrics.tabs.basketball
                                : t.metrics.tabs.sailing}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-white whitespace-nowrap">
                            {team.combinedScore.toFixed(1)}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('select');
                                setTeamFilter(team.team);
                                setView('athletes');
                              }}
                              className="text-xs font-medium text-[#24D9FF] hover:text-white transition-colors cursor-pointer"
                            >
                              {isFr ? 'Voir l’équipe' : 'View roster'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Bottom App Quick-Launch Strip */}
              <div className="px-6 py-4 border-t border-white/10 bg-[#0B0C18] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-400">
                  {isFr
                    ? 'Explorer les applications d’analyse :'
                    : 'Open sport analysis apps:'}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onSelectApp('rowmotion-ai');
                    }}
                    className="inline-flex items-center gap-1 text-[#24D9FF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.metrics.table.launchRowing}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onSelectApp('basketmotion-ai');
                    }}
                    className="inline-flex items-center gap-1 text-[#FF6B1A] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.metrics.table.launchBasketball}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onSelectApp('sailmotion-ai');
                    }}
                    className="inline-flex items-center gap-1 text-[#A96BFF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.metrics.table.launchSailing}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
