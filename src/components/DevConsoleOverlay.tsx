import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  Globe,
  Pause,
  Play,
  RefreshCw,
  Terminal,
  X,
} from 'lucide-react';
import { FOUNDER_WEBSITE, MOTION_APPLICATIONS } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { ComponentPerfEntry, getPerfSnapshot } from '../utils/perfRegistry';

interface EndpointProbe {
  id: string;
  name: string;
  url: string;
  latencyMs: number | null;
  status: 'idle' | 'probing' | 'reachable' | 'restricted';
}

interface SystemStats {
  fps: number;
  frameDeltaMs: number;
  domNodes: number;
  heapUsedMb: number | null;
  heapLimitMb: number | null;
  domReadyMs: number | null;
  gpuRenderer: string;
  dpr: number;
}

interface PerformanceMemory {
  usedJSHeapSize: number;
  jsHeapSizeLimit: number;
}

function detectWebGLRendererName(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'Unavailable';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return 'Standard WebGL';
    return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'WebGL');
  } catch {
    return 'Unavailable';
  }
}

function readDomNavigationMs(): number | null {
  try {
    const navEntries = performance.getEntriesByType(
      'navigation'
    ) as PerformanceNavigationTiming[];
    if (navEntries && navEntries.length > 0) {
      const val = navEntries[0].domContentLoadedEventEnd;
      return val > 0 ? Number(val.toFixed(1)) : null;
    }
  } catch {
    // Ignore unsupported navigation timing
  }
  return null;
}

const INITIAL_ENDPOINTS: EndpointProbe[] = [
  ...MOTION_APPLICATIONS.map((app) => ({
    id: app.id,
    name: app.name,
    url: app.liveUrl,
    latencyMs: null,
    status: 'idle' as const,
  })),
  {
    id: 'founder-site',
    name: 'Mouad Mouasseif',
    url: FOUNDER_WEBSITE,
    latencyMs: null,
    status: 'idle' as const,
  },
];

/**
 * Hidden Developer & System Performance Console.
 * Toggled via Ctrl+Shift+D, Cmd+Shift+D, or "`" (backtick outside text inputs).
 * Press Escape to close.
 */
export const DevConsoleOverlay: React.FC = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [componentStats, setComponentStats] = useState<ComponentPerfEntry[]>([]);
  const [endpoints, setEndpoints] = useState<EndpointProbe[]>(INITIAL_ENDPOINTS);
  const [isProbing, setIsProbing] = useState(false);
  const [system, setSystem] = useState<SystemStats>({
    fps: 60,
    frameDeltaMs: 16.7,
    domNodes: 0,
    heapUsedMb: null,
    heapLimitMb: null,
    domReadyMs: null,
    gpuRenderer: 'WebGL',
    dpr: 1,
  });

  // Global shortcut listener: Ctrl/Cmd+Shift+D or Backtick (`) + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const isShortcutCombo =
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'd';

      const isBacktick = e.key === '`' && !e.ctrlKey && !e.metaKey && !e.altKey && !isFormInput;

      if (isShortcutCombo || isBacktick) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Measure live latency against MOTION AI ecosystem Vercel deployments
  const probeEcosystemLatency = useCallback(async () => {
    setIsProbing(true);
    setEndpoints((prev) =>
      prev.map((ep) => ({ ...ep, status: 'probing' }))
    );

    const results = await Promise.all(
      INITIAL_ENDPOINTS.map(async (ep) => {
        const start = performance.now();
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 3500);
        try {
          await fetch(ep.url, {
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-store',
            signal: controller.signal,
          });
          window.clearTimeout(timeoutId);
          const elapsed = Number((performance.now() - start).toFixed(1));
          return {
            ...ep,
            latencyMs: elapsed,
            status: 'reachable' as const,
          };
        } catch {
          window.clearTimeout(timeoutId);
          const elapsed = Number((performance.now() - start).toFixed(1));
          return {
            ...ep,
            latencyMs: elapsed,
            status: 'restricted' as const,
          };
        }
      })
    );

    setEndpoints(results);
    setIsProbing(false);
  }, []);

  // Initialize GPU/Nav info & trigger initial probe when console opens
  useEffect(() => {
    if (!isOpen) return;

    const gpuRenderer = detectWebGLRendererName();
    const domReadyMs = readDomNavigationMs();
    setComponentStats(getPerfSnapshot());
    setSystem((prev) => ({
      ...prev,
      gpuRenderer,
      domReadyMs,
      dpr: Number((window.devicePixelRatio || 1).toFixed(2)),
    }));

    probeEcosystemLatency();
  }, [isOpen, probeEcosystemLatency]);

  // Live RAF FPS + Memory + Profiler snapshot loop (only active when console is open & unpaused)
  useEffect(() => {
    if (!isOpen || isPaused) return;

    let frameCount = 0;
    let lastSampleTime = performance.now();
    let rafId = 0;

    const sampleLoop = (now: number) => {
      frameCount += 1;
      const elapsed = now - lastSampleTime;

      if (elapsed >= 450) {
        const measuredFps = Math.min(
          240,
          Math.round((frameCount * 1000) / Math.max(1, elapsed))
        );
        const frameDeltaMs = Number((elapsed / Math.max(1, frameCount)).toFixed(1));

        const perfMem = (
          performance as Performance & { memory?: PerformanceMemory }
        ).memory;
        const heapUsedMb = perfMem
          ? Number((perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1))
          : null;
        const heapLimitMb = perfMem
          ? Number((perfMem.jsHeapSizeLimit / (1024 * 1024)).toFixed(0))
          : null;

        setSystem((prev) => ({
          ...prev,
          fps: measuredFps,
          frameDeltaMs,
          domNodes: document.querySelectorAll('*').length,
          heapUsedMb,
          heapLimitMb,
        }));
        setComponentStats(getPerfSnapshot());

        frameCount = 0;
        lastSampleTime = now;
      }

      rafId = window.requestAnimationFrame(sampleLoop);
    };

    rafId = window.requestAnimationFrame(sampleLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, isPaused]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.devConsole.title}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-[#04040A]/80"
    >
      <div className="w-full max-w-5xl max-h-[90vh] rounded-2xl border border-white/15 bg-[#070710] shadow-[0_28px_90px_-15px_rgba(36,217,255,0.28)] flex flex-col overflow-hidden">
        {/* Top accent bar */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#8D3CFF] via-[#24D9FF] to-[#8D3CFF]"
        />

        {/* Console Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#0B0C18] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Terminal className="w-4 h-4 text-[#24D9FF] shrink-0" aria-hidden="true" />
            <span className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-white truncate">
              {t.devConsole.title}
            </span>
            <span className="hidden md:inline-block font-mono text-[10px] px-2 py-0.5 rounded border border-white/12 bg-[#070710] text-slate-400">
              Ctrl/Cmd+Shift+D · `
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={probeEcosystemLatency}
              disabled={isProbing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-200 hover:text-white rounded-lg border border-white/12 bg-[#121426] hover:border-[#24D9FF]/50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#24D9FF] ${
                  isProbing ? 'animate-spin' : ''
                }`}
              />
              <span>{t.devConsole.probeButton}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-200 hover:text-white rounded-lg border border-white/12 bg-[#121426] hover:border-white/25 transition-colors cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#24D9FF]" />
                  <span>{t.devConsole.resume}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#A96BFF]" />
                  <span>{t.devConsole.pause}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t.devConsole.close}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/12 bg-[#121426] text-slate-300 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Console Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. Real-Time System Runtime Metrics */}
          <section aria-label={t.devConsole.systemSection}>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#24D9FF] mb-3">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.devConsole.systemSection}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  {t.devConsole.renderFps}
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                  {system.fps} <span className="text-xs text-[#24D9FF]">FPS</span>
                </p>
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  {t.devConsole.frameDelta}
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                  {system.frameDeltaMs}{' '}
                  <span className="text-xs text-[#A96BFF]">ms</span>
                </p>
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  {t.devConsole.jsHeap}
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                  {system.heapUsedMb !== null ? `${system.heapUsedMb}` : 'N/A'}
                  {system.heapUsedMb !== null && (
                    <span className="text-xs text-slate-400"> MB</span>
                  )}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  {t.devConsole.domNodes}
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                  {system.domNodes}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  {t.devConsole.domReady}
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                  {system.domReadyMs !== null ? `${system.domReadyMs}` : '—'}
                  {system.domReadyMs !== null && (
                    <span className="text-xs text-[#24D9FF]"> ms</span>
                  )}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
                <p className="font-mono text-[10px] uppercase text-slate-400">
                  DPR · WebGL
                </p>
                <p
                  title={system.gpuRenderer}
                  className="mt-1 font-mono text-xs font-medium text-slate-200 truncate"
                >
                  {system.dpr}x · {system.gpuRenderer}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 2. React Component Mount & Render Durations */}
            <section
              aria-label={t.devConsole.profilerSection}
              className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0D0E1B] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#A96BFF]">
                  <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.devConsole.profilerSection}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  React.Profiler
                </span>
              </div>

              <div className="divide-y divide-white/8">
                {componentStats.length === 0 ? (
                  <p className="p-4 font-mono text-xs text-slate-400">
                    {t.devConsole.noProfilerData}
                  </p>
                ) : (
                  componentStats.map((entry) => (
                    <div
                      key={entry.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 font-mono text-xs"
                    >
                      <div className="min-w-0">
                        <p className="text-white font-medium truncate">
                          {entry.id}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {entry.phase} · {entry.renderCount}x
                        </p>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-[#24D9FF] font-semibold">
                          {entry.actualDuration.toFixed(2)} ms
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          base {entry.baseDuration.toFixed(2)} ms
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* 3. Ecosystem Endpoint & API Latency */}
            <section
              aria-label={t.devConsole.latencySection}
              className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0D0E1B] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#24D9FF]">
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.devConsole.latencySection}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {t.devConsole.probeMode}
                </span>
              </div>

              <div className="divide-y divide-white/8">
                {endpoints.map((ep) => {
                  const barPct =
                    ep.latencyMs !== null
                      ? Math.min(100, Math.max(8, (ep.latencyMs / 600) * 100))
                      : 0;

                  return (
                    <div
                      key={ep.id}
                      className="px-4 py-2.5 space-y-1.5 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">
                            {ep.name}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {ep.url}
                          </p>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <span
                            className={
                              ep.status === 'reachable'
                                ? 'text-[#24D9FF] font-semibold'
                                : ep.status === 'probing'
                                ? 'text-slate-400'
                                : 'text-amber-400'
                            }
                          >
                            {ep.status === 'probing'
                              ? '...'
                              : ep.latencyMs !== null
                              ? `${ep.latencyMs} ms`
                              : '—'}
                          </span>
                          <span className="block text-[10px] text-slate-500">
                            {t.devConsole.statusLabels[ep.status]}
                          </span>
                        </div>
                      </div>

                      <div className="h-1 w-full rounded bg-[#070710] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${barPct}%`,
                            backgroundColor:
                              ep.status === 'reachable' ? '#24D9FF' : '#8D3CFF',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
