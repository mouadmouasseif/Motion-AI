import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  ExternalLink,
  FileText,
  Search,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BASKETBALL_SOURCES,
  BENMHINE_BAL_GAME_LOG,
  MOROCCAN_BASKETBALL_META,
  MOROCCAN_CLUBS,
  MOROCCAN_MATCH_RESULTS,
  MOROCCAN_PLAYERS,
  type BasketballSeasonKey,
} from '../data/moroccanBasketball';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';

type BasketballTab = 'bal' | 'players' | 'matches' | 'clubs' | 'sources';
type GenderFilter = 'ALL' | 'Men' | 'Women';
type ClubCategoryFilter = 'ALL' | 'Men' | 'Women' | 'Both';
type SeasonFilter = 'ALL' | BasketballSeasonKey;

export const MoroccanBasketballSection: React.FC = () => {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  const [activeTab, setActiveTab] = useState<BasketballTab>('bal');
  const [playerQuery, setPlayerQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('ALL');
  const [clubFilter, setClubFilter] = useState<string>('ALL');
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>('ALL');
  const [clubCategoryFilter, setClubCategoryFilter] =
    useState<ClubCategoryFilter>('ALL');

  const playerClubs = useMemo(() => {
    const unique = Array.from(new Set(MOROCCAN_PLAYERS.map((p) => p.club)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, []);

  const filteredPlayers = useMemo(() => {
    const q = playerQuery.trim().toLowerCase();
    return MOROCCAN_PLAYERS.filter((p) => {
      if (genderFilter !== 'ALL' && p.gender !== genderFilter) return false;
      if (clubFilter !== 'ALL' && p.club !== clubFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.club.toLowerCase().includes(q) ||
        p.nationality.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q)
      );
    });
  }, [clubFilter, genderFilter, playerQuery]);

  const filteredMatches = useMemo(() => {
    if (seasonFilter === 'ALL') return MOROCCAN_MATCH_RESULTS;
    return MOROCCAN_MATCH_RESULTS.filter((m) => m.season === seasonFilter);
  }, [seasonFilter]);

  const filteredClubs = useMemo(() => {
    if (clubCategoryFilter === 'ALL') return MOROCCAN_CLUBS;
    return MOROCCAN_CLUBS.filter((c) => c.category === clubCategoryFilter);
  }, [clubCategoryFilter]);

  const balChartData = useMemo(() => {
    return [...BENMHINE_BAL_GAME_LOG].reverse().map((g) => ({
      label: `${g.date.slice(5)}`,
      opponent: g.opponent,
      phase: g.phase,
      min: g.min,
      pts: g.pts,
      reb: g.reb,
      ast: g.ast,
      to: g.to,
    }));
  }, []);

  const balSummary = useMemo(() => {
    const totals = BENMHINE_BAL_GAME_LOG.reduce(
      (acc, g) => ({
        games: acc.games + 1,
        min: acc.min + g.min,
        pts: acc.pts + g.pts,
        reb: acc.reb + g.reb,
        ast: acc.ast + g.ast,
      }),
      { games: 0, min: 0, pts: 0, reb: 0, ast: 0 }
    );
    return totals;
  }, []);

  const handleExportActiveTab = () => {
    triggerHaptic('success');
    if (activeTab === 'bal') {
      downloadCsv(
        'soufiane-benmhine-bal-2026-gamelog.csv',
        ['Date', 'Opponent', 'Phase', 'MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'TO'],
        BENMHINE_BAL_GAME_LOG.map((g) => [
          g.date,
          g.opponent,
          g.phase,
          g.min,
          g.pts,
          g.reb,
          g.ast,
          g.stl,
          g.blk,
          g.to,
        ])
      );
      return;
    }
    if (activeTab === 'players') {
      downloadCsv(
        'morocco-basketball-players-initial.csv',
        ['Name', 'Club', 'Position', 'Nationality', 'Height_cm', 'Birth_date', 'Gender', 'Source_note'],
        filteredPlayers.map((p) => [
          p.name,
          p.club,
          p.position,
          p.nationality,
          p.heightCm ?? '',
          p.birthDate,
          p.gender,
          p.sourceNote,
        ])
      );
      return;
    }
    if (activeTab === 'matches') {
      downloadCsv(
        'morocco-basketball-match-results-frmbb.csv',
        ['Date', 'Season', 'Competition', 'Match_ID', 'Home_Team', 'Away_Team', 'Home_Score', 'Away_Score', 'Venue', 'Source_note'],
        filteredMatches.map((m) => [
          m.date,
          m.season,
          m.competition,
          m.matchId,
          m.homeTeam,
          m.awayTeam,
          m.homeScore,
          m.awayScore,
          m.venue,
          m.sourceNote,
        ])
      );
      return;
    }
    if (activeTab === 'clubs') {
      downloadCsv(
        'morocco-basketball-clubs-initial.csv',
        ['Code', 'Name', 'Category', 'City', 'Source'],
        filteredClubs.map((c) => [
          c.code,
          c.name,
          isFr ? c.categoryLabelFr : c.categoryLabelEn,
          c.city,
          c.source,
        ])
      );
      return;
    }
    downloadCsv(
      'morocco-basketball-verification-sources.csv',
      ['Source', 'URL', 'Content'],
      BASKETBALL_SOURCES.map((s) => [s.source, s.url, isFr ? s.contentFr : s.contentEn])
    );
  };

  const tabs: { id: BasketballTab; label: string; count: number }[] = [
    {
      id: 'bal',
      label: isFr ? 'Journal BAL' : 'Game Log (BAL)',
      count: BENMHINE_BAL_GAME_LOG.length,
    },
    {
      id: 'players',
      label: isFr ? 'Joueurs' : 'Players',
      count: MOROCCAN_PLAYERS.length,
    },
    {
      id: 'matches',
      label: isFr ? 'Résultats FRMBB' : 'Match Results',
      count: MOROCCAN_MATCH_RESULTS.length,
    },
    {
      id: 'clubs',
      label: isFr ? 'Clubs' : 'Clubs',
      count: MOROCCAN_CLUBS.length,
    },
    {
      id: 'sources',
      label: isFr ? 'Sources' : 'Sources',
      count: BASKETBALL_SOURCES.length,
    },
  ];

  return (
    <section
      id="moroccan-basketball-db"
      aria-label={
        isFr
          ? 'Base de données Basketball Maroc'
          : 'Moroccan Basketball League Database'
      }
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#FF6B1A] mb-3 inline-flex items-center gap-2">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              {isFr
                ? 'Basketball Maroc · Échantillon initial vérifiable'
                : 'Moroccan Basketball · Verifiable Initial Dataset'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {isFr
                ? 'Base de données Ligues & BAL Maroc'
                : 'Moroccan League & BAL Database'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {isFr
                ? '21 clubs recensés, 23 joueurs et joueuses, 36 scores collectifs FRMBB (DEXH 2024-25, DEXD 2025-26, DEXH 2026-27) et un journal individuel BAL 2026 vérifiable.'
                : '21 unique clubs, 23 men and women players, 36 FRMBB team scores (DEXH 2024-25, DEXD 2025-26, DEXH 2026-27), and a verifiable BAL 2026 individual game log.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <a
              href={MOROCCAN_BASKETBALL_META.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-white/15 bg-[#0D0E1B] text-slate-200 hover:border-[#FF6B1A]/60 hover:text-white transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#FF6B1A]" aria-hidden="true" />
              {isFr ? 'PDF Source (7 p.)' : 'Source PDF (7 p.)'}
            </a>
            <button
              type="button"
              onClick={handleExportActiveTab}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#FF6B1A] text-white hover:bg-[#ff7f38] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {isFr ? 'Exporter CSV' : 'Export CSV'}
            </button>
          </div>
        </div>

        {/* Honest Page 1 Provenance Notice */}
        <div className="mb-8 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3.5 flex items-start gap-3">
          <AlertTriangle
            className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            {isFr ? (
              <>
                <strong className="font-semibold text-amber-300">
                  Précaution méthodologique :
                </strong>{' '}
                échantillon initial non exhaustif (version du{' '}
                {MOROCCAN_BASKETBALL_META.versionDate}). Les pages FRMBB
                publient uniquement des scores collectifs et ne permettent pas de
                déduire les points, rebonds ou passes individuels. Les stats
                individuelles ne sont affichées que lorsqu’une source officielle
                (ex. BAL) publie un journal de match.
              </>
            ) : (
              <>
                <strong className="font-semibold text-amber-300">
                  Data provenance notice:
                </strong>{' '}
                verifiable initial sample, not exhaustive (snapshot{' '}
                {MOROCCAN_BASKETBALL_META.versionDate}). FRMBB pages report
                team scores only and cannot be used to infer individual points,
                rebounds, or assists. Individual box-score stats appear only
                where an official source (e.g., BAL) publishes a game log.
              </>
            )}
          </p>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {[
            {
              label: isFr ? 'Clubs uniques' : 'Unique Clubs',
              value: MOROCCAN_CLUBS.length,
              sub: isFr ? 'Hommes, Femmes & Mixtes' : 'Men, Women & Both',
            },
            {
              label: isFr ? 'Joueurs / Joueuses' : 'Players Indexed',
              value: MOROCCAN_PLAYERS.length,
              sub: 'BAL · FIBA · AfroBasket',
            },
            {
              label: isFr ? 'Scores FRMBB' : 'FRMBB Team Scores',
              value: MOROCCAN_MATCH_RESULTS.length,
              sub: isFr ? '3 saisons sélectionnées' : '3 selected seasons',
            },
            {
              label: isFr ? 'Matchs BAL (box-score)' : 'BAL Game-Log Entries',
              value: BENMHINE_BAL_GAME_LOG.length,
              sub: MOROCCAN_BASKETBALL_META.featuredPlayer.name,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-[#0D0E1B] px-4 py-3.5"
            >
              <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400">
                {stat.label}
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-white tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-400 truncate">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label={
            isFr
              ? 'Vues de la base de données Basketball Maroc'
              : 'Moroccan basketball database views'
          }
          className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-white/10"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic('soft');
                  setActiveTab(tab.id);
                }}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF6B1A]/15 text-[#FF8A45] border border-[#FF6B1A]/40'
                    : 'text-slate-400 hover:text-white border border-transparent hover:bg-white/5'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] opacity-80">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        <div className="rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden">
          {activeTab === 'bal' && (
            <div className="p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white">
                    {MOROCCAN_BASKETBALL_META.featuredPlayer.name} —{' '}
                    {MOROCCAN_BASKETBALL_META.featuredPlayer.club} (
                    {MOROCCAN_BASKETBALL_META.featuredPlayer.competition})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {isFr
                      ? 'Extrait individuel du journal de matchs BAL 2026 (MIN, PTS, REB, AST, STL, BLK, TO). Ce tableau ne constitue pas une moyenne de saison.'
                      : 'Individual BAL 2026 game-log extract (MIN, PTS, REB, AST, STL, BLK, TO). This table does NOT represent a season average.'}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono text-slate-300 shrink-0">
                  <span>
                    <strong className="text-white">{balSummary.pts}</strong> PTS
                  </span>
                  <span>
                    <strong className="text-white">{balSummary.reb}</strong> REB
                  </span>
                  <span>
                    <strong className="text-white">{balSummary.ast}</strong> AST
                  </span>
                  <span>
                    <strong className="text-[#FF8A45]">
                      {balSummary.min.toFixed(1)}
                    </strong>{' '}
                    MIN
                  </span>
                </div>
              </div>

              <div className="h-[280px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={balChartData}
                    margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fill: '#24D9FF', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="m"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0B14',
                        borderColor: 'rgba(255,255,255,0.15)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#E2E8F0',
                      }}
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload;
                        return row
                          ? `${row.opponent} (${row.phase})`
                          : '';
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="pts"
                      name="PTS"
                      fill="#FF6B1A"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="reb"
                      name="REB"
                      fill="#8B5CF6"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="ast"
                      name="AST"
                      fill="#10B981"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="min"
                      name="MIN"
                      stroke="#24D9FF"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#24D9FF' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-white/[0.03] text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
                      <th className="py-3 px-4 font-medium">Date</th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Adversaire' : 'Opponent'}
                      </th>
                      <th className="py-3 px-4 font-medium">Phase</th>
                      <th className="py-3 px-3 font-medium text-right">MIN</th>
                      <th className="py-3 px-3 font-medium text-right">PTS</th>
                      <th className="py-3 px-3 font-medium text-right">REB</th>
                      <th className="py-3 px-3 font-medium text-right">AST</th>
                      <th className="py-3 px-3 font-medium text-right">STL</th>
                      <th className="py-3 px-3 font-medium text-right">BLK</th>
                      <th className="py-3 px-3 font-medium text-right">TO</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                    {BENMHINE_BAL_GAME_LOG.map((g) => (
                      <tr
                        key={`${g.date}-${g.opponent}`}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                          {g.date}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-white font-medium whitespace-nowrap">
                          {g.opponent}
                        </td>
                        <td className="py-2.5 px-4 font-sans text-slate-400 whitespace-nowrap">
                          {g.phase}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#24D9FF]">
                          {g.min}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#FF8A45] font-semibold">
                          {g.pts}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-200">
                          {g.reb}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-200">
                          {g.ast}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {g.stl}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-400">
                          {g.blk}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {g.to}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'players' && (
            <div className="p-5 sm:p-6">
              <div className="flex flex-col md:flex-row gap-3 mb-5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={playerQuery}
                    onChange={(e) => setPlayerQuery(e.target.value)}
                    placeholder={
                      isFr
                        ? 'Rechercher un joueur, club, poste ou nationalité…'
                        : 'Search player, club, position, or nationality…'
                    }
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#070710] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B1A]/60"
                  />
                </div>
                <select
                  aria-label={isFr ? 'Filtrer par genre' : 'Filter by gender'}
                  value={genderFilter}
                  onChange={(e) =>
                    setGenderFilter(e.target.value as GenderFilter)
                  }
                  className="px-3 py-2 rounded-lg bg-[#070710] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#FF6B1A]/60"
                >
                  <option value="ALL">
                    {isFr ? 'Hommes & Femmes' : 'All genders'}
                  </option>
                  <option value="Men">{isFr ? 'Hommes' : 'Men'}</option>
                  <option value="Women">{isFr ? 'Femmes' : 'Women'}</option>
                </select>
                <select
                  aria-label={isFr ? 'Filtrer par club' : 'Filter by club'}
                  value={clubFilter}
                  onChange={(e) => setClubFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#070710] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-[#FF6B1A]/60"
                >
                  <option value="ALL">
                    {isFr ? 'Tous les clubs' : 'All clubs'}
                  </option>
                  {playerClubs.map((club) => (
                    <option key={club} value={club}>
                      {club}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-white/[0.03] text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Nom' : 'Name'}
                      </th>
                      <th className="py-3 px-4 font-medium">Club</th>
                      <th className="py-3 px-3 font-medium">
                        {isFr ? 'Poste' : 'Pos'}
                      </th>
                      <th className="py-3 px-3 font-medium">
                        {isFr ? 'Nationalité' : 'Nationality'}
                      </th>
                      <th className="py-3 px-3 font-medium text-right">
                        {isFr ? 'Taille' : 'Height'}
                      </th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Naissance' : 'Birth Date'}
                      </th>
                      <th className="py-3 px-4 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredPlayers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-slate-400"
                        >
                          {isFr
                            ? 'Aucun joueur ne correspond à ces filtres.'
                            : 'No players match the current filters.'}
                        </td>
                      </tr>
                    ) : (
                      filteredPlayers.map((p) => (
                        <tr
                          key={`${p.name}-${p.club}`}
                          className="hover:bg-white/[0.03] transition-colors"
                        >
                          <td className="py-2.5 px-4 text-white font-medium whitespace-nowrap">
                            {p.name}
                          </td>
                          <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                            {p.club}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-300">
                            {p.position}
                          </td>
                          <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                            {p.nationality}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-200 tabular-nums whitespace-nowrap">
                            {p.heightCm ? `${p.heightCm} cm` : '—'}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                            {p.birthDate}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-400 min-w-[200px]">
                            {p.sourceNote}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'matches' && (
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    ['ALL', 'DEXH 2026-27', 'DEXD 2025-26', 'DEXH 2024-25'] as const
                  ).map((s) => {
                    const active = seasonFilter === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSeasonFilter(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FF6B1A] text-white'
                            : 'bg-[#070710] border border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {s === 'ALL' ? (isFr ? 'Toutes' : 'All seasons') : s}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-amber-300/90 inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {isFr
                    ? 'DBL006 (MTB 12–65 MAS, 12/10/2026) à vérifier sur feuille officielle.'
                    : 'DBL006 (MTB 12–65 MAS, 2026-10-12) flagged for official scoresheet verification.'}
                </p>
              </div>

              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-white/[0.03] text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
                      <th className="py-3 px-4 font-medium">ID</th>
                      <th className="py-3 px-4 font-medium">Date</th>
                      <th className="py-3 px-3 font-medium">
                        {isFr ? 'Saison' : 'Season'}
                      </th>
                      <th className="py-3 px-4 font-medium text-right">
                        {isFr ? 'Domicile' : 'Home'}
                      </th>
                      <th className="py-3 px-3 font-medium text-center">
                        Score
                      </th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Extérieur' : 'Away'}
                      </th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Lieu' : 'Venue'}
                      </th>
                      <th className="py-3 px-4 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredMatches.map((m) => (
                      <tr
                        key={m.matchId}
                        className={
                          m.flagged
                            ? 'bg-amber-500/[0.08] hover:bg-amber-500/[0.12] transition-colors'
                            : 'hover:bg-white/[0.03] transition-colors'
                        }
                      >
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                          {m.matchId}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                          {m.date}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-400 whitespace-nowrap">
                          {m.season}
                        </td>
                        <td className="py-2.5 px-4 text-right text-white font-medium whitespace-nowrap">
                          {m.homeTeam}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold tabular-nums whitespace-nowrap">
                          <span
                            className={
                              m.flagged ? 'text-amber-300' : 'text-[#FF8A45]'
                            }
                          >
                            {m.homeScore} – {m.awayScore}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-white font-medium whitespace-nowrap">
                          {m.awayTeam}
                        </td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                          {m.venue}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {m.flagged && (
                            <AlertTriangle
                              className="w-3.5 h-3.5 inline text-amber-400 mr-1.5 -mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          {m.sourceNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'clubs' && (
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {(
                  [
                    { id: 'ALL', label: isFr ? 'Tous' : 'All' },
                    { id: 'Both', label: isFr ? 'Hommes & Femmes' : 'Men & Women' },
                    { id: 'Men', label: isFr ? 'Hommes' : 'Men' },
                    { id: 'Women', label: isFr ? 'Femmes' : 'Women' },
                  ] as const
                ).map((cat) => {
                  const active = clubCategoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setClubCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF6B1A] text-white'
                          : 'bg-[#070710] border border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-white/[0.03] text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
                      <th className="py-3 px-4 font-medium">Code</th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Nom officiel / affiché' : 'Club Name'}
                      </th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Catégorie' : 'Category'}
                      </th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Ville' : 'City'}
                      </th>
                      <th className="py-3 px-4 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredClubs.map((c) => (
                      <tr
                        key={c.code}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono font-semibold text-[#FF8A45] whitespace-nowrap">
                          {c.code}
                        </td>
                        <td className="py-2.5 px-4 text-white font-medium">
                          {c.name}
                        </td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                          {isFr ? c.categoryLabelFr : c.categoryLabelEn}
                        </td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                          {c.city}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {c.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'sources' && (
            <div className="p-5 sm:p-6">
              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-white/[0.03] text-slate-400 uppercase text-[11px] tracking-wider border-b border-white/10">
                      <th className="py-3 px-4 font-medium">Source</th>
                      <th className="py-3 px-4 font-medium">
                        {isFr ? 'Contenu exploitable' : 'Available Content'}
                      </th>
                      <th className="py-3 px-4 font-medium text-right">
                        {isFr ? 'Lien' : 'Link'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {BASKETBALL_SOURCES.map((s) => (
                      <tr
                        key={s.url}
                        className="hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="py-3 px-4 text-white font-medium whitespace-nowrap">
                          {s.source}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {isFr ? s.contentFr : s.contentEn}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FF8A45] hover:text-white transition-colors"
                          >
                            {isFr ? 'Ouvrir' : 'Open'}
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
