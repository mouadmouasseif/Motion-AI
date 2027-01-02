import React, { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, ChevronDown, ChevronUp, Waves } from 'lucide-react';
import { EcosystemSensorNode } from '../../data/sensorNodes';
import { triggerHaptic } from '../../utils/haptics';

export type TelemetrySample = {
  t: string;
  [slug: string]: number | string;
};

interface OscillationTelemetryChartProps {
  nodes: EcosystemSensorNode[];
  activeNode: EcosystemSensorNode;
  samples: TelemetrySample[];
  isPlaying: boolean;
  isFr: boolean;
  orbitSpeedMultiplier: number;
  activeTestSlugs: Record<string, boolean>;
  onSelectNode: (node: EcosystemSensorNode) => void;
  defaultOpen?: boolean;
}

type ChartViewMode = 'focus' | 'all';

function getNominalFrequencyHz(node: EcosystemSensorNode): number {
  switch (node.slug) {
    case 'rowmotion-ai':
      return 2.15;
    case 'rowmotion-race':
      return 3.45;
    case 'basketmotion-ai':
      return 2.65;
    case 'sailmotion-ai':
      return 1.75;
    case 'sailmotion-race':
      return 1.35;
    default:
      return 2.0;
  }
}

export const OscillationTelemetryChart: React.FC<OscillationTelemetryChartProps> = ({
  nodes,
  activeNode,
  samples,
  isPlaying,
  isFr,
  orbitSpeedMultiplier,
  activeTestSlugs,
  onSelectNode,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [mode, setMode] = useState<ChartViewMode>('focus');

  const stats = useMemo(() => {
    if (samples.length === 0) {
      const nom = getNominalFrequencyHz(activeNode);
      return { current: nom, peak: nom, avg: nom, nominal: nom };
    }
    const vals = samples
      .map((s) => Number(s[activeNode.slug]))
      .filter((n) => Number.isFinite(n));
    if (vals.length === 0) {
      const nom = getNominalFrequencyHz(activeNode);
      return { current: nom, peak: nom, avg: nom, nominal: nom };
    }
    const current = vals[vals.length - 1];
    const peak = Math.max(...vals);
    const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
    return {
      current,
      peak,
      avg,
      nominal: getNominalFrequencyHz(activeNode),
    };
  }, [activeNode, samples]);

  const yDomain = useMemo<[number, number]>(() => {
    if (mode === 'all') {
      return [0.6, 5.2];
    }
    const min = Math.max(0.4, Math.floor((stats.nominal - 1.0) * 2) / 2);
    const max = Math.ceil((Math.max(stats.peak + 0.35, stats.nominal + 1.3)) * 2) / 2;
    return [min, max];
  }, [mode, stats.nominal, stats.peak]);

  const isNodeTesting = Boolean(activeTestSlugs[activeNode.slug]);

  return (
    <div
      className="pointer-events-auto rounded-xl border border-white/15 bg-[#0B0C18]/96 shadow-2xl overflow-hidden"
      role="region"
      aria-label={
        isFr
          ? 'Graphique télémétrie fréquences d’oscillation en direct'
          : 'Live node oscillation frequency telemetry chart'
      }
    >
      {/* Header Bar */}
      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Waves
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: activeNode.accentHex }}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] font-semibold text-white truncate">
            {isFr ? 'Oscillation Live' : 'Oscillation Telemetry'}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border shrink-0 ${
              isPlaying
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full ${
                isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {isPlaying ? (isFr ? 'Direct' : 'Live') : isFr ? 'Pause' : 'Paused'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('soft');
            setOpen((prev) => !prev);
          }}
          aria-expanded={open}
          aria-label={
            open
              ? isFr
                ? 'Réduire le graphique télémétrie'
                : 'Collapse telemetry chart'
              : isFr
                ? 'Afficher le graphique télémétrie'
                : 'Expand telemetry chart'
          }
          className="text-slate-400 hover:text-white cursor-pointer p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
        >
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <div className="p-3 space-y-2.5">
          {/* Readout Summary + Mode Switch */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <div>
                <p className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                  {activeNode.nodeId}
                </p>
                <p
                  className="font-mono text-lg font-bold leading-tight tabular-nums"
                  style={{ color: isNodeTesting ? '#FBBF24' : activeNode.accentHex }}
                >
                  {stats.current.toFixed(2)}
                  <span className="text-[10px] font-medium text-slate-400 ml-0.5">Hz</span>
                </p>
              </div>
              <div className="border-l border-white/10 pl-2.5 space-y-0.5">
                <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {isFr ? 'Pic' : 'Peak'}{' '}
                  <span className="text-white font-semibold">{stats.peak.toFixed(2)}</span>
                </p>
                <p className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {isFr ? 'Moy' : 'Avg'}{' '}
                  <span className="text-slate-200">{stats.avg.toFixed(2)}</span>
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label={isFr ? 'Mode d’affichage du graphique' : 'Telemetry chart view mode'}
              className="inline-flex rounded-md border border-white/12 bg-[#070710] p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  setMode('focus');
                }}
                aria-pressed={mode === 'focus'}
                className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded transition-colors cursor-pointer ${
                  mode === 'focus'
                    ? 'bg-[#24D9FF] text-[#070710] font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isFr ? 'Nœud' : 'Node'}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  setMode('all');
                }}
                aria-pressed={mode === 'all'}
                className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded transition-colors cursor-pointer ${
                  mode === 'all'
                    ? 'bg-[#8D3CFF] text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isFr ? 'Tous 5' : 'All 5'}
              </button>
            </div>
          </div>

          {/* Real-Time Recharts Oscillation Graph */}
          <div className="h-[118px] w-full rounded-lg border border-white/10 bg-[#070710] px-1 pt-2 pb-1">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={samples}
                margin={{ top: 4, right: 6, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id={`osc-fill-${activeNode.slug}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={activeNode.accentHex} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={activeNode.accentHex} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="t"
                  tick={{ fill: '#94A3B8', fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  minTickGap={24}
                />
                <YAxis
                  domain={yDomain}
                  tick={{ fill: '#94A3B8', fontSize: 9 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v.toFixed(1)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0C18',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: '8px',
                    fontSize: '10px',
                    padding: '6px 8px',
                    color: '#F8FAFC',
                  }}
                  labelStyle={{ color: '#94A3B8', marginBottom: 2, fontFamily: 'monospace' }}
                  formatter={(value: unknown, name: unknown) => {
                    const slug = String(name ?? '');
                    const match = nodes.find((n) => n.slug === slug);
                    const numeric = Number(value);
                    const formatted = Number.isFinite(numeric) ? `${numeric.toFixed(2)} Hz` : '—';
                    return [formatted, match ? match.appName : slug];
                  }}
                />
                {mode === 'focus' && (
                  <ReferenceLine
                    y={stats.nominal}
                    stroke="rgba(255,255,255,0.28)"
                    strokeDasharray="3 3"
                  />
                )}

                {mode === 'focus' ? (
                  <Area
                    type="monotone"
                    dataKey={activeNode.slug}
                    stroke={isNodeTesting ? '#FBBF24' : activeNode.accentHex}
                    strokeWidth={2}
                    fill={`url(#osc-fill-${activeNode.slug})`}
                    isAnimationActive={false}
                    dot={false}
                    activeDot={{
                      r: 3.5,
                      fill: isNodeTesting ? '#FBBF24' : activeNode.accentHex,
                      stroke: '#070710',
                      strokeWidth: 1.5,
                    }}
                  />
                ) : (
                  nodes.map((node) => {
                    const isActive = node.slug === activeNode.slug;
                    return (
                      <Line
                        key={node.slug}
                        type="monotone"
                        dataKey={node.slug}
                        stroke={node.accentHex}
                        strokeWidth={isActive ? 2.2 : 1.25}
                        strokeOpacity={isActive ? 1 : 0.62}
                        dot={false}
                        isAnimationActive={false}
                        activeDot={{ r: 3, fill: node.accentHex }}
                      />
                    );
                  })
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Legend (All 5 Mode) or Speed/Status Footer */}
          {mode === 'all' ? (
            <div className="flex flex-wrap gap-1">
              {nodes.map((node) => {
                const selected = node.slug === activeNode.slug;
                return (
                  <button
                    key={node.slug}
                    type="button"
                    onClick={() => onSelectNode(node)}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono transition-colors cursor-pointer ${
                      selected
                        ? 'bg-white/10 text-white border-white/30'
                        : 'bg-transparent text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: node.accentHex }}
                    />
                    <span>{node.nodeId.replace('NODE-', '')}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Activity
                  className="w-3 h-3"
                  style={{ color: activeNode.accentHex }}
                  aria-hidden="true"
                />
                {isFr
                  ? `Réf ${stats.nominal.toFixed(2)} Hz · simulé`
                  : `Nominal ${stats.nominal.toFixed(2)} Hz · sim`}
              </span>
              <span className="text-slate-300 tabular-nums">
                {orbitSpeedMultiplier.toFixed(1)}× {isFr ? 'vitesse' : 'rate'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export { getNominalFrequencyHz };
