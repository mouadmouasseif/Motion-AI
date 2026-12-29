import React from 'react';
import { X } from 'lucide-react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useLanguage } from '../i18n/LanguageContext';
import { SPORT_ACCENTS, UnifiedAthleteRow } from '../types/metrics';
import { triggerHaptic } from '../utils/haptics';

interface AthleteComparePanelProps {
  athletes: UnifiedAthleteRow[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

const COMPARE_COLORS = ['#24D9FF', '#FF6B1A', '#A96BFF'] as const;

export const AthleteComparePanel: React.FC<AthleteComparePanelProps> = ({
  athletes,
  onRemove,
  onClear,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  if (athletes.length === 0) return null;

  const axisLabels = [
    { key: 'power' as const, label: isFr ? 'Puissance' : 'Power' },
    { key: 'speed' as const, label: isFr ? 'Vitesse' : 'Speed' },
    { key: 'consistency' as const, label: isFr ? 'Régularité' : 'Consistency' },
    { key: 'technique' as const, label: isFr ? 'Technique' : 'Technique' },
    { key: 'efficiency' as const, label: isFr ? 'Efficacité' : 'Efficiency' },
  ];

  const radarData = axisLabels.map((axis) => {
    const point: Record<string, string | number> = { axis: axis.label };
    athletes.forEach((athlete, idx) => {
      point[`a${idx}`] = athlete.radar[axis.key];
    });
    return point;
  });

  return (
    <div
      role="region"
      aria-label={isFr ? 'Comparaison face-à-face' : 'Head-to-head comparison'}
      className="rounded-2xl border border-white/12 bg-[#0D0E1B] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#24D9FF]">
            {isFr ? 'Comparaison normalisée' : 'Normalized Comparison'}
          </p>
          <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white mt-0.5">
            {isFr
              ? `Face-à-face (${athletes.length}/3 athlètes)`
              : `Head-to-Head (${athletes.length}/3 Athletes)`}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('soft');
            onClear();
          }}
          className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white border border-white/12 rounded-lg hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isFr ? 'Tout retirer' : 'Clear selection'}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar Overlay */}
        <div className="lg:col-span-6 h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius="72%">
              <PolarGrid stroke="rgba(255,255,255,0.12)" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: '#CBD5E1', fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[60, 100]}
                tick={{ fill: '#64748B', fontSize: 10 }}
                axisLine={false}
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
              <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
              {athletes.map((athlete, idx) => {
                const color = COMPARE_COLORS[idx] ?? SPORT_ACCENTS[athlete.sport];
                return (
                  <Radar
                    key={athlete.id}
                    name={`${athlete.athlete} (${athlete.sportLabel})`}
                    dataKey={`a${idx}`}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                );
              })}
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Side-by-Side Comparison Columns */}
        <div className="lg:col-span-6 divide-y divide-white/10">
          {athletes.map((athlete, idx) => {
            const seriesColor = COMPARE_COLORS[idx] ?? SPORT_ACCENTS[athlete.sport];
            return (
              <div
                key={athlete.id}
                className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className="font-mono text-xs font-semibold tabular-nums"
                      style={{ color: seriesColor }}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-semibold text-white truncate">
                      {athlete.athlete}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-300">
                      {athlete.sportLabel}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-400 truncate">
                      {athlete.team}
                    </span>
                  </div>

                  <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-300">
                    {athlete.primaryStat}
                    <span className="text-slate-500 mx-2">/</span>
                    {athlete.telemetryLine}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-400">
                    <span>
                      {isFr ? 'Puiss.' : 'PWR'}{' '}
                      <strong className="text-white">{athlete.radar.power}</strong>
                    </span>
                    <span>
                      {isFr ? 'Vit.' : 'SPD'}{' '}
                      <strong className="text-white">{athlete.radar.speed}</strong>
                    </span>
                    <span>
                      {isFr ? 'Rég.' : 'CON'}{' '}
                      <strong className="text-white">{athlete.radar.consistency}</strong>
                    </span>
                    <span>
                      {isFr ? 'Tech.' : 'TEC'}{' '}
                      <strong className="text-white">{athlete.radar.technique}</strong>
                    </span>
                    <span>
                      {isFr ? 'Indice' : 'IDX'}{' '}
                      <strong style={{ color: seriesColor }}>{athlete.aiScore.toFixed(1)}</strong>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    onRemove(athlete.id);
                  }}
                  aria-label={isFr ? `Retirer ${athlete.athlete}` : `Remove ${athlete.athlete}`}
                  className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
