import React, { useMemo, useState } from 'react';
import { Award, Download, Timer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatSecondsToClock,
  OLYMPIC_ROWERS,
  OLYMPIC_SPLITS,
} from '../data/olympicRowing';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';

type SplitViewMode = 'total' | 'pace500';

export const OlympicRowingSection: React.FC = () => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [viewMode, setViewMode] = useState<SplitViewMode>('total');

  const chartData = useMemo(
    () =>
      OLYMPIC_SPLITS.map((row) => ({
        round: isFr ? row.labelFr : row.labelEn,
        majdouline:
          viewMode === 'total'
            ? Number(row.majdoulineSec.toFixed(2))
            : Number((row.majdoulineSec / 4).toFixed(2)),
        sarah:
          viewMode === 'total'
            ? Number(row.sarahSec.toFixed(2))
            : Number((row.sarahSec / 4).toFixed(2)),
        majDisplay:
          viewMode === 'total'
            ? row.majdoulineDisplay
            : `${formatSecondsToClock(row.majdoulineSec / 4)} /500m`,
        sarahDisplay:
          viewMode === 'total'
            ? row.sarahDisplay
            : `${formatSecondsToClock(row.sarahSec / 4)} /500m`,
        delta: row.majdoulineSec - row.sarahSec,
      })),
    [isFr, viewMode]
  );

  const handleExportCsv = () => {
    triggerHaptic('success');
    downloadCsv(
      'morocco-olympic-rowing-w1x-benchmark.csv',
      [
        isFr ? 'Phase' : 'Round',
        'Majdouline El Allaoui (Paris 2024)',
        'Majdouline Pace /500m',
        'Sarah Fraincart (Tokyo 2020)',
        'Sarah Pace /500m',
        'Delta (Paris - Tokyo sec)',
      ],
      OLYMPIC_SPLITS.map((s) => [
        isFr ? s.labelFr : s.labelEn,
        s.majdoulineDisplay,
        formatSecondsToClock(s.majdoulineSec / 4),
        s.sarahDisplay,
        formatSecondsToClock(s.sarahSec / 4),
        (s.majdoulineSec - s.sarahSec).toFixed(2),
      ])
    );
  };

  return (
    <section
      id="olympic-rowing"
      aria-label={isFr ? 'Analyse Aviron Olympique' : 'Olympic Rowing Analysis'}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {isFr
                ? 'Aviron Olympique · Maroc (Skiff W1x)'
                : 'Olympic Rowing Telemetry · Morocco (W1x)'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {isFr
                ? 'Tokyo 2020 vs Paris 2024 : Analyse des chronos'
                : 'Tokyo 2020 vs Paris 2024 race-time benchmark'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {isFr
                ? 'Comparaison officielle des manches 2000 m entre Sarah Fraincart (Tokyo 2020, 29e) et Majdouline El Allaoui (Paris 2024, 31e) avec calcul automatique du rythme moyen /500 m.'
                : 'Official 2000m round-by-round telemetry comparing Sarah Fraincart (Tokyo 2020, 29th) and Majdouline El Allaoui (Paris 2024, 31st), including derived 500m split paces.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label={isFr ? 'Mode d’affichage' : 'Split view mode'}
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
            >
              {(
                [
                  { id: 'total', label: isFr ? 'Temps 2000 m' : '2000m Time' },
                  { id: 'pace500', label: isFr ? 'Allure /500 m' : 'Pace /500m' },
                ] as const
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      triggerHaptic('select');
                      setViewMode(tab.id);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#24D9FF] text-[#070710] font-semibold'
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
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* Two Athlete Poster Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {OLYMPIC_ROWERS.map((rower) => (
            <article
              key={rower.id}
              className="rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
            >
              <div className="sm:col-span-5 relative bg-[#070710] min-h-[260px] flex items-center justify-center overflow-hidden">
                <img
                  src={rower.posterSrc}
                  alt={`${rower.name} — ${rower.games} Olympic Rowing W1x performance poster`}
                  width={480}
                  height={440}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-[11px] font-mono uppercase tracking-[0.16em]"
                      style={{ color: rower.accentHex }}
                    >
                      {rower.games}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-300">
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      {isFr ? rower.overallRankFr : rower.overallRankEn}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white leading-tight">
                    {rower.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {rower.event} · {rower.club}
                  </p>
                  <p className="mt-3 text-xs text-slate-300 leading-relaxed">
                    {isFr ? rower.milestoneFr : rower.milestoneEn}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {isFr ? 'Meilleur Chrono' : 'Olympic Best'}
                    </p>
                    <p
                      className="font-mono text-xl font-bold tabular-nums mt-0.5"
                      style={{ color: rower.accentHex }}
                    >
                      {rower.bestTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {isFr ? 'Allure /500 m' : 'Avg /500m Pace'}
                    </p>
                    <p className="font-mono text-xl font-bold tabular-nums text-white mt-0.5">
                      {rower.bestPace500m}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Comparison Chart + Split Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D0E1B] p-5 sm:p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {viewMode === 'total'
                    ? isFr
                      ? 'Chronos 2000 m par manche (secondes — plus bas = plus rapide)'
                      : '2000m race time by round (seconds — lower is faster)'
                    : isFr
                      ? 'Allure moyenne par 500 m (secondes — plus bas = plus rapide)'
                      : 'Derived average pace per 500m (seconds — lower is faster)'}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#24D9FF]" aria-hidden="true" />
                  <span>Paris 2024</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#8D3CFF]" aria-hidden="true" />
                  <span>Tokyo 2020</span>
                </span>
              </div>
            </div>

            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis
                    dataKey="round"
                    tick={{ fill: '#cbd5e1', fontSize: 11 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={viewMode === 'total' ? [490, 535] : [122, 134]}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `${v}s`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0]?.payload as (typeof chartData)[number];
                      return (
                        <div className="rounded-xl border border-white/15 bg-[#070710]/95 p-3 text-xs shadow-xl">
                          <p className="font-display text-base font-bold text-white mb-1.5">
                            {label}
                          </p>
                          <p className="font-mono text-[#24D9FF]">
                            Paris 2024 (Majdouline): {d.majDisplay}
                          </p>
                          <p className="font-mono text-[#A96BFF] mt-0.5">
                            Tokyo 2020 (Sarah): {d.sarahDisplay}
                          </p>
                          <p className="font-mono text-slate-300 mt-1.5 pt-1.5 border-t border-white/10">
                            {isFr ? 'Écart' : 'Delta'}: {d.delta > 0 ? `+${d.delta.toFixed(2)}s` : `${d.delta.toFixed(2)}s`}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="majdouline"
                    name="Majdouline El Allaoui (Paris 2024)"
                    fill="#24D9FF"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="sarah"
                    name="Sarah Fraincart (Tokyo 2020)"
                    fill="#8D3CFF"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden flex flex-col justify-between">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0B0C18] text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4">{isFr ? 'Manche' : 'Round'}</th>
                    <th className="py-3.5 px-3 text-[#24D9FF]">Paris 2024</th>
                    <th className="py-3.5 px-3 text-[#A96BFF]">Tokyo 2020</th>
                    <th className="py-3.5 px-4 text-right">{isFr ? 'Écart' : 'Delta'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 font-mono tabular-nums">
                  {OLYMPIC_SPLITS.map((row) => {
                    const delta = row.majdoulineSec - row.sarahSec;
                    const parisFaster = delta < 0;
                    return (
                      <tr key={row.roundKey} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-4 font-sans text-slate-200 font-medium">
                          {isFr ? row.labelFr : row.labelEn}
                        </td>
                        <td className="py-3.5 px-3 text-white font-semibold">
                          {row.majdoulineDisplay}
                        </td>
                        <td className="py-3.5 px-3 text-slate-300">
                          {row.sarahDisplay}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-semibold ${
                            parisFaster ? 'text-[#24D9FF]' : 'text-[#A96BFF]'
                          }`}
                        >
                          {delta > 0 ? `+${delta.toFixed(2)}s` : `${delta.toFixed(2)}s`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0B0C18] flex items-start gap-3">
              <Timer className="w-4 h-4 text-[#24D9FF] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-slate-300 leading-relaxed">
                {isFr
                  ? 'Évolution olympique : Majdouline El Allaoui améliore la référence marocaine féminine en finale de 4,57 secondes (8:20.81 contre 8:25.38), soit 1,15 s de gain par 500 m.'
                  : 'Olympic progression: Majdouline El Allaoui improved Morocco’s women’s single scull Olympic final benchmark by 4.57 seconds (8:20.81 vs 8:25.38), gaining 1.15s per 500m.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
