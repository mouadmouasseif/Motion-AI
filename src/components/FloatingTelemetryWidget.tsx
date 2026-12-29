import React, { useEffect, useId, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Gauge,
  Pause,
  Play,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerHaptic } from '../utils/haptics';

type TelemetryStreamId = 'rowing' | 'basketball' | 'sailing';

interface TelemetrySample {
  fps: number;
  throughputMbps: number;
  latencyMs: number;
  nodesPerSec: number;
  history: number[];
}

const STREAM_BASELINES: Record<
  TelemetryStreamId,
  { baseFps: number; baseMbps: number; baseNodes: number; accentHex: string }
> = {
  rowing: { baseFps: 142, baseMbps: 27.8, baseNodes: 1920, accentHex: '#24D9FF' },
  basketball: { baseFps: 164, baseMbps: 34.2, baseNodes: 2480, accentHex: '#FF6B1A' },
  sailing: { baseFps: 128, baseMbps: 22.6, baseNodes: 1640, accentHex: '#8D3CFF' },
};

function createInitialSample(stream: TelemetryStreamId): TelemetrySample {
  const b = STREAM_BASELINES[stream];
  const initialHistory = Array.from({ length: 18 }, (_, i) =>
    Number((b.baseMbps + Math.sin(i * 0.55) * 1.9).toFixed(1))
  );
  return {
    fps: b.baseFps,
    throughputMbps: b.baseMbps,
    latencyMs: Number((1000 / b.baseFps).toFixed(1)),
    nodesPerSec: b.baseNodes,
    history: initialHistory,
  };
}

export const FloatingTelemetryWidget: React.FC = () => {
  const { t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const gradientId = useId();

  const [stream, setStream] = useState<TelemetryStreamId>('rowing');
  const [isExpanded, setIsExpanded] = useState(true);
  const [isRunning, setIsRunning] = useState(() => !prefersReduced);
  const [sample, setSample] = useState<TelemetrySample>(() =>
    createInitialSample('rowing')
  );

  // Reset baseline smoothly when active stream changes
  useEffect(() => {
    setSample(createInitialSample(stream));
  }, [stream]);

  // Simulated real-time AI inference & data throughput ticker
  useEffect(() => {
    if (!isRunning) return;

    let tickCount = 0;
    const interval = window.setInterval(() => {
      tickCount += 1;
      const base = STREAM_BASELINES[stream];
      setSample((prev) => {
        const waveA = Math.sin(tickCount * 0.72);
        const waveB = Math.cos(tickCount * 0.43);
        const jitter = ((tickCount * 17) % 11 - 5) * 0.14;

        const nextFps = Number(
          Math.max(
            60,
            base.baseFps + waveA * 6.4 + waveB * 3.1 + jitter * 4
          ).toFixed(1)
        );
        const nextMbps = Number(
          Math.max(
            8,
            base.baseMbps + waveB * 2.8 + waveA * 1.3 + jitter * 1.8
          ).toFixed(1)
        );
        const nextLatency = Number((1000 / nextFps).toFixed(1));
        const nextNodes = Math.round(
          base.baseNodes + waveA * 110 + waveB * 65 + jitter * 80
        );

        return {
          fps: nextFps,
          throughputMbps: nextMbps,
          latencyMs: nextLatency,
          nodesPerSec: nextNodes,
          history: [...prev.history.slice(1), nextMbps],
        };
      });
    }, 850);

    return () => window.clearInterval(interval);
  }, [isRunning, stream]);

  const activeConfig = STREAM_BASELINES[stream];
  const activeStreamCopy = t.telemetry.streams[stream];

  // Build SVG sparkline polyline & fill polygon coordinates
  const svgW = 280;
  const svgH = 44;
  const minVal = Math.min(...sample.history) - 2;
  const maxVal = Math.max(...sample.history) + 2;
  const range = Math.max(1, maxVal - minVal);

  const coords = sample.history.map((val, idx) => {
    const x = (idx / Math.max(1, sample.history.length - 1)) * svgW;
    const y = svgH - ((val - minVal) / range) * (svgH - 8) - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePoints = coords.join(' ');
  const areaPoints = `0,${svgH} ${linePoints} ${svgW},${svgH}`;

  return (
    <aside
      aria-label={t.telemetry.title}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[calc(100vw-2rem)]"
    >
      <div className="relative rounded-xl border border-white/15 bg-[#0B0C18]/96 shadow-[0_20px_60px_-15px_rgba(36,217,255,0.22)] overflow-hidden">
        {/* Crisp top accent hairline */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full"
          style={{
            background: `linear-gradient(90deg, #8D3CFF, ${activeConfig.accentHex}, #8D3CFF)`,
          }}
        />

        {/* Compact Collapsed Bar OR Expanded Header */}
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Cpu
              className="w-4 h-4 shrink-0"
              style={{ color: activeConfig.accentHex }}
              aria-hidden="true"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white whitespace-nowrap">
              {t.telemetry.title}
            </span>
            {!isExpanded && (
              <span className="font-mono text-[11px] tabular-nums text-slate-300 border-l border-white/12 pl-2.5 whitespace-nowrap">
                {sample.fps.toFixed(1)} FPS · {sample.throughputMbps.toFixed(1)} MB/s
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setIsRunning((prev) => !prev);
              }}
              aria-label={isRunning ? t.telemetry.pause : t.telemetry.resume}
              className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-white/10 bg-[#121426] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              {isRunning ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setIsExpanded((prev) => !prev);
              }}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? t.telemetry.collapse : t.telemetry.expand}
              className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-white/10 bg-[#121426] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Telemetry Body */}
        {isExpanded && (
          <div className="w-[304px] sm:w-[332px] px-3.5 pb-3.5 pt-1 border-t border-white/8 space-y-3">
            {/* Stream selector */}
            <div className="flex items-center justify-between gap-2 pt-1.5">
              <div
                role="tablist"
                aria-label={t.telemetry.title}
                className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-white/10 bg-[#070710]"
              >
                {(['rowing', 'basketball', 'sailing'] as TelemetryStreamId[]).map(
                  (id) => {
                    const active = stream === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          triggerHaptic('select');
                          setStream(id);
                        }}
                        className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#8D3CFF] text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {t.telemetry.streams[id].label}
                      </button>
                    );
                  }
                )}
              </div>

              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {t.telemetry.simulatedTag}
              </span>
            </div>

            {/* Dual Metric Readout Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-white/10 bg-[#070710] p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  <Gauge
                    className="w-3 h-3 shrink-0 text-[#24D9FF]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.telemetry.processingSpeed}</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white leading-none">
                  {sample.fps.toFixed(1)}{' '}
                  <span className="text-xs font-medium text-[#24D9FF]">FPS</span>
                </p>
                <p className="mt-1 font-mono text-[10px] tabular-nums text-slate-400">
                  {sample.latencyMs.toFixed(1)} {t.telemetry.frameTimeSuffix}
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#070710] p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  <Activity
                    className="w-3 h-3 shrink-0 text-[#A96BFF]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.telemetry.dataThroughput}</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white leading-none">
                  {sample.throughputMbps.toFixed(1)}{' '}
                  <span className="text-xs font-medium text-[#A96BFF]">MB/s</span>
                </p>
                <p className="mt-1 font-mono text-[10px] tabular-nums text-slate-400">
                  {sample.nodesPerSec.toLocaleString()} {t.telemetry.keypointsSuffix}
                </p>
              </div>
            </div>

            {/* Throughput Sparkline Chart */}
            <div className="rounded-lg border border-white/10 bg-[#070710] px-2.5 py-2">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>{t.telemetry.throughputGraphLabel}</span>
                <span
                  className="font-mono truncate max-w-[165px]"
                  style={{ color: activeConfig.accentHex }}
                >
                  {activeStreamCopy.detail}
                </span>
              </div>
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-11 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={activeConfig.accentHex}
                      stopOpacity="0.35"
                    />
                    <stop
                      offset="100%"
                      stopColor={activeConfig.accentHex}
                      stopOpacity="0.0"
                    />
                  </linearGradient>
                </defs>
                <polygon points={areaPoints} fill={`url(#${gradientId})`} />
                <polyline
                  fill="none"
                  stroke={activeConfig.accentHex}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={linePoints}
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
