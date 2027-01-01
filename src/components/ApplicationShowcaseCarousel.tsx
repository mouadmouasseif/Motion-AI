import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePerformanceSync } from '../context/PerformanceSyncContext';
import { MotionApplication } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications, PREVIEW_MODULES_I18N } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { AppEmblem, AvailabilityBadge, CampaignVisual } from './BrandMark';
import { ParallaxLayer, ParallaxMedia } from './ParallaxLayer';

interface ApplicationShowcaseCarouselProps {
  onSelectApp: (slug: string) => void;
}

export const ApplicationShowcaseCarousel: React.FC<
  ApplicationShowcaseCarouselProps
> = ({ onSelectApp }) => {
  const { language, t } = useLanguage();
  const { isSynced } = usePerformanceSync();
  const syncPulseClass = isSynced ? 'perf-sync-active' : '';
  const applications = getApplications(language);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  const activeApp: MotionApplication = applications[activeIndex];
  const preview = PREVIEW_MODULES_I18N[language][activeApp.slug];
  const mini = t.showcase.miniUi;

  useEffect(() => {
    if (isPaused || isHovered || mobileDetailsOpen) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % applications.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPaused, isHovered, mobileDetailsOpen, applications.length]);

  const handlePrev = () => {
    triggerHaptic('soft');
    setMobileDetailsOpen(false);
    setActiveIndex(
      (prev) => (prev - 1 + applications.length) % applications.length
    );
  };

  const handleNext = () => {
    triggerHaptic('soft');
    setMobileDetailsOpen(false);
    setActiveIndex((prev) => (prev + 1) % applications.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const renderSportMiniUi = (slug: string) => {
    if (slug === 'basketmotion-ai') {
      return (
        <div className="mt-4 space-y-3">
          <div className={`rounded-xl border border-white/10 bg-[#070710] p-3.5 ${syncPulseClass}`}>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white">
                  {mini.shotAnalysis}
                </p>
                <p className="font-mono text-[10px] text-slate-400">
                  {mini.formatsLabel}
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xl font-bold tabular-nums text-[#FF6B1A]">
                  68%
                </span>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {mini.shotAccuracy}
                </p>
              </div>
            </div>

            {/* SVG Half-Court Shot Chart Heatmap */}
            <svg
              viewBox="0 0 260 128"
              className="w-full h-28 rounded-lg border border-white/8 bg-[#0A0B15]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="heatHotspot1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FF6B1A" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#FF6B1A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="heatHotspot2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#24D9FF" stopOpacity="0.72" />
                  <stop offset="60%" stopColor="#24D9FF" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#24D9FF" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Court Lines */}
              <rect x="8" y="6" width="244" height="116" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <rect x="96" y="6" width="68" height="58" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
              <circle cx="130" cy="64" r="20" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              <path d="M 32 6 L 32 48 A 98 90 0 0 0 228 48 L 228 6" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
              <line x1="118" y1="14" x2="142" y2="14" stroke="#FF6B1A" strokeWidth="2" />
              <circle cx="130" cy="20" r="4.5" fill="none" stroke="#FF6B1A" strokeWidth="1.5" />

              {/* Heat Zones */}
              <circle cx="72" cy="74" r="30" fill="url(#heatHotspot1)" />
              <circle cx="188" cy="68" r="26" fill="url(#heatHotspot1)" />
              <circle cx="130" cy="36" r="24" fill="url(#heatHotspot2)" />
              <circle cx="38" cy="34" r="18" fill="url(#heatHotspot2)" />

              {/* Tracked Release Arcs */}
              <path
                d="M 72 74 Q 100 18 130 20"
                fill="none"
                stroke="#24D9FF"
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
              <circle cx="72" cy="74" r="2.5" fill="#FF6B1A" />
              <circle cx="188" cy="68" r="2.5" fill="#FF6B1A" />
              <circle cx="38" cy="34" r="2.5" fill="#24D9FF" />
            </svg>
          </div>

          <div className={`px-3.5 py-2.5 rounded-xl border border-white/8 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B1A] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium text-white truncate">
                {mini.aiCoachActive}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#24D9FF] shrink-0">
              {preview.rows[2]?.tag ?? 'AI'}
            </span>
          </div>

          <div className={`px-3.5 py-2 rounded-xl border border-[#FF6B1A]/30 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
            <div className="flex items-center gap-2 min-w-0">
              <WifiOff className="w-3.5 h-3.5 text-[#FF6B1A] shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-medium text-white truncate">
                {language === 'fr'
                  ? 'Mode hors ligne · Terrain sans Wi-Fi'
                  : 'Offline Mode · Court-side without Wi-Fi'}
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#FF6B1A] shrink-0">
              {language === 'fr' ? 'ACTIF' : 'READY'}
            </span>
          </div>
        </div>
      );
    }

    if (slug === 'rowmotion-ai') {
      return (
        <div className="mt-4 space-y-3">
          {/* 3 Biomechanical Metric Gauges matching RowMotion AI Tablet View */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-xl border border-[#24D9FF]/25 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.cadenceLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#24D9FF]">
                32
              </p>
              <p className="font-mono text-[10px] text-slate-500">spm</p>
            </div>
            <div className={`rounded-xl border border-white/10 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.powerLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                285 <span className="text-xs text-[#8D3CFF]">W</span>
              </p>
              <p className="font-mono text-[10px] text-slate-500">drive peak</p>
            </div>
            <div className={`rounded-xl border border-white/10 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.speedLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                8.4
              </p>
              <p className="font-mono text-[10px] text-slate-500">km/h</p>
            </div>
          </div>

          {/* Stroke Kinematics & Skeleton Curve */}
          <div className={`rounded-xl border border-white/10 bg-[#070710] p-3.5 ${syncPulseClass}`}>
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2">
              <span className="font-medium text-slate-200">{preview.rows[0]?.label}</span>
              <span className="font-mono text-[#24D9FF]">Catch → Finish</span>
            </div>
            <svg viewBox="0 0 260 56" className="w-full h-14" aria-hidden="true">
              <line x1="0" y1="42" x2="260" y2="42" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <path
                d="M 8 42 C 42 42, 62 12, 108 14 C 148 16, 178 38, 252 38"
                fill="none"
                stroke="#24D9FF"
                strokeWidth="2"
              />
              <path
                d="M 8 42 C 54 38, 76 24, 122 26 C 166 28, 200 40, 252 40"
                fill="none"
                stroke="#8D3CFF"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <circle cx="62" cy="24" r="3" fill="#24D9FF" />
              <circle cx="108" cy="14" r="3.5" fill="#FFFFFF" stroke="#24D9FF" strokeWidth="1.5" />
              <circle cx="178" cy="34" r="3" fill="#8D3CFF" />
            </svg>
          </div>

          <div className={`px-3.5 py-2.5 rounded-xl border border-white/8 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-[#24D9FF] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium text-white truncate">
                {mini.aiCoachActive}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#24D9FF] shrink-0">
              Stroke Sync
            </span>
          </div>
        </div>
      );
    }

    if (slug === 'sailmotion-ai') {
      return (
        <div className="mt-4 space-y-3">
          {/* 3 ILCA Telemetry Cards matching SailMotion AI Tablet UI */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-xl border border-[#24D9FF]/25 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.sailAngleLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#24D9FF]">
                32°
              </p>
              <p className="font-mono text-[10px] text-slate-500">ILCA rig</p>
            </div>
            <div className={`rounded-xl border border-white/10 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.speedLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                12.4
              </p>
              <p className="font-mono text-[10px] text-slate-500">
                {language === 'fr' ? 'nds' : 'kts'}
              </p>
            </div>
            <div className={`rounded-xl border border-white/10 bg-[#070710] p-3 ${syncPulseClass}`}>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {mini.stabilityLabel}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#A96BFF]">
                87%
              </p>
              <p className="font-mono text-[10px] text-slate-500">trim sync</p>
            </div>
          </div>

          {/* MediaPipe Sail & Sailor Pose Angle Schematic */}
          <div className={`rounded-xl border border-white/10 bg-[#070710] p-3.5 ${syncPulseClass}`}>
            <div className="flex items-center justify-between text-[10px] mb-2">
              <span className="font-mono text-[#24D9FF]">{mini.mediapipeLabel}</span>
              <span className="font-mono text-slate-400">Heel 14° · Hike Pose</span>
            </div>
            <svg viewBox="0 0 260 66" className="w-full h-16" aria-hidden="true">
              <line x1="12" y1="54" x2="248" y2="54" stroke="rgba(36,217,255,0.28)" strokeWidth="1" />
              {/* Hull & mast vector */}
              <path d="M 88 52 L 154 52 L 166 44 L 82 44 Z" fill="rgba(255,255,255,0.08)" stroke="#24D9FF" strokeWidth="1.2" />
              <line x1="126" y1="44" x2="146" y2="8" stroke="#FFFFFF" strokeWidth="1.5" />
              <path d="M 146 8 Q 178 26 168 42 L 128 42 Z" fill="rgba(36,217,255,0.16)" stroke="#24D9FF" strokeWidth="1.2" />
              {/* Sailor MediaPipe keypoints */}
              <line x1="94" y1="45" x2="74" y2="34" stroke="#A96BFF" strokeWidth="1.6" />
              <line x1="74" y1="34" x2="58" y2="27" stroke="#24D9FF" strokeWidth="1.6" />
              <circle cx="94" cy="45" r="2.5" fill="#A96BFF" />
              <circle cx="74" cy="34" r="2.5" fill="#24D9FF" />
              <circle cx="58" cy="27" r="2.5" fill="#FFFFFF" />
              {/* Angle arc */}
              <path d="M 126 24 A 20 20 0 0 1 139 21" fill="none" stroke="#24D9FF" strokeWidth="1.2" strokeDasharray="2 2" />
            </svg>
          </div>

          <div className={`px-3.5 py-2.5 rounded-xl border border-white/8 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-[#24D9FF] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium text-white truncate">
                {mini.aiCoachActive}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#24D9FF] shrink-0">
              ILCA · AI
            </span>
          </div>
        </div>
      );
    }

    if (slug === 'sailmotion-race') {
      return (
        <div className="mt-4 space-y-3">
          <div className={`rounded-xl border border-white/10 bg-[#070710] p-3.5 ${syncPulseClass}`}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white">
                {mini.courseMapLabel}
              </span>
              <span className="font-mono text-[10px] text-[#24D9FF]">
                {mini.rulesBadge}
              </span>
            </div>

            {/* SVG Tactical Regatta Course Map with Buoys */}
            <svg
              viewBox="0 0 260 110"
              className="w-full h-24 rounded-lg border border-white/8 bg-[#090B15]"
              aria-hidden="true"
            >
              {/* Wind arrows */}
              <path d="M 130 8 L 130 22 M 126 17 L 130 22 L 134 17" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" fill="none" />
              {/* Laylines */}
              <polygon
                points="130,26 62,88 198,88"
                fill="rgba(36,217,255,0.05)"
                stroke="rgba(36,217,255,0.35)"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              {/* Track lines */}
              <polyline
                points="100,90 88,62 128,28 170,66 156,90"
                fill="none"
                stroke="#24D9FF"
                strokeWidth="1.6"
              />
              <polyline
                points="152,90 166,56 132,32 104,70 112,90"
                fill="none"
                stroke="#8D3CFF"
                strokeWidth="1.4"
              />
              {/* Buoys */}
              <circle cx="130" cy="26" r="4.5" fill="#FF6B1A" stroke="#FFFFFF" strokeWidth="1" />
              <circle cx="62" cy="88" r="4" fill="#24D9FF" />
              <circle cx="198" cy="88" r="4" fill="#8D3CFF" />
              <line x1="70" y1="88" x2="190" y2="88" stroke="rgba(255,255,255,0.22)" strokeWidth="1" strokeDasharray="3 3" />
              {/* Labels */}
              <text x="139" y="29" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                {mini.windwardMark}
              </text>
              <text x="86" y="102" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                {mini.leewardMark}
              </text>
            </svg>
          </div>

          <div className={`px-3.5 py-2.5 rounded-xl border border-white/8 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
            <span className="text-xs font-medium text-white truncate">
              {mini.drawBoatList}
            </span>
            <span className="font-mono text-[11px] text-[#24D9FF] shrink-0">
              ILCA 2147 · Live
            </span>
          </div>
        </div>
      );
    }

    // rowmotion-race (6-Lane 2000m Regatta Timing Table + Offline Firebase Realtime DB)
    const lanes = [
      { lane: 'L1', club: 'Club A · 2000m', time: '1:32.45', lead: true },
      { lane: 'L2', club: 'Club B · 2000m', time: '1:33.12', lead: false },
      { lane: 'L3', club: 'Club C · 2000m', time: '1:33.87', lead: false },
      { lane: 'L4', club: 'Club D · 2000m', time: '1:34.56', lead: false },
      { lane: 'L5', club: 'Club E · 2000m', time: '1:35.21', lead: false },
      { lane: 'L6', club: 'Club F · 2000m', time: '1:36.02', lead: false },
    ];

    return (
      <div className="mt-4 space-y-3">
        <div className={`rounded-xl border border-white/10 bg-[#070710] overflow-hidden ${syncPulseClass}`}>
          <div className="px-3.5 py-2 border-b border-white/8 flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider">
            <span className="font-semibold text-white">{mini.lanes2000m}</span>
            <span className="font-mono text-[#A96BFF]">{mini.laneDrawLabel}</span>
          </div>
          <div className="divide-y divide-white/6">
            {lanes.map((row) => (
              <div
                key={row.lane}
                className="px-3.5 py-1.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-[11px] font-bold w-6 ${
                      row.lead ? 'text-[#24D9FF]' : 'text-slate-400'
                    }`}
                  >
                    {row.lane}
                  </span>
                  <span className="text-slate-200 truncate">{row.club}</span>
                </div>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    row.lead ? 'text-[#24D9FF]' : 'text-slate-300'
                  }`}
                >
                  {row.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={`px-3.5 py-2.5 rounded-xl border border-[#8D3CFF]/30 bg-[#070710]/90 flex items-center justify-between gap-3 ${syncPulseClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="w-3.5 h-3.5 text-[#A96BFF] shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-medium text-white truncate">
              {mini.offlineSyncLabel}
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#24D9FF] shrink-0">SYNC OK</span>
        </div>
      </div>
    );
  };

  return (
    <section
      id="showcase"
      aria-label={t.showcase.eyebrow}
      onKeyDown={handleKeyDown}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710] overflow-hidden"
    >
      <ParallaxLayer
        aria-hidden={true}
        offset={42}
        className="pointer-events-none absolute -right-32 top-1/4 w-[460px] h-[460px] rounded-full bg-[#8D3CFF]/12 blur-[140px]"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Carousel Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.showcase.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.showcase.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {t.showcase.subtitle}
            </p>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs tabular-nums text-slate-400 mr-2">
              0{activeIndex + 1} / 0{applications.length}
            </span>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setIsPaused((prev) => !prev);
              }}
              aria-label={isPaused ? t.showcase.resume : t.showcase.pause}
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/12 bg-[#0D0E1B] text-slate-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              {isPaused ? (
                <Play className="w-4 h-4" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handlePrev}
              aria-label={t.showcase.prev}
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/12 bg-[#0D0E1B] text-slate-200 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label={t.showcase.next}
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/12 bg-[#0D0E1B] text-slate-200 hover:text-white hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Interactive Carousel Stage */}
        <div
          tabIndex={0}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`group relative rounded-2xl border border-white/12 bg-[#0D0E1B] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${syncPulseClass}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] z-30 transition-colors duration-300"
            style={{
              background: `linear-gradient(90deg, transparent, ${activeApp.accentHex}, transparent)`,
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeApp.id}-${language}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[440px] sm:min-h-[480px]"
            >
              {/* Left 7 Cols: Campaign Visual Backdrop */}
              <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] overflow-hidden bg-[#070710]">
                <ParallaxMedia
                  offset={16}
                  scale={1.08}
                  className="absolute inset-0 w-full h-full"
                >
                  <CampaignVisual
                    src={activeApp.heroImage}
                    alt={activeApp.heroImageAlt}
                    title={activeApp.name}
                    accentHex={activeApp.accentHex}
                    className="w-full h-full"
                    imgClassName="object-cover object-center opacity-80 group-hover:scale-[1.03] transition-transform duration-500"
                    scrim={false}
                  />
                </ParallaxMedia>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070710]/85 via-[#070710]/35 to-[#0D0E1B]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-transparent to-[#070710]/45"
                />

                <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-between h-full">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <AppEmblem
                      slug={activeApp.slug}
                      name={activeApp.name}
                      accentHex={activeApp.accentHex}
                      logoSrc={activeApp.logoSrc}
                      logoSurface={activeApp.logoSurface}
                      logoLayout={activeApp.logoLayout}
                    />
                    <div className="flex flex-col sm:items-end gap-2">
                      <span
                        className="text-xs font-medium tracking-[0.16em] uppercase"
                        style={{ color: activeApp.accentHex }}
                      >
                        {activeApp.categoryLabel}
                      </span>
                      {activeApp.supportsMobileAndWeb && activeApp.availabilityLabel && (
                        <AvailabilityBadge
                          label={activeApp.availabilityLabel}
                          accentHex={activeApp.accentHex}
                          compact
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-16 sm:mt-24 max-w-lg">
                    <p
                      className="text-xs font-semibold uppercase tracking-[0.18em]"
                      style={{ color: activeApp.accentHex }}
                    >
                      {activeApp.shortTagline}
                    </p>
                    <h3 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-1">
                      {activeApp.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-2">
                      {activeApp.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Sport-Specific Application Mini-UI Preview */}
              <div className="lg:col-span-5 p-6 sm:p-8 bg-[#0B0C18] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10">
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {preview.workspaceLabel}
                    </span>
                    {isSynced ? (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-[#24D9FF]/50 bg-[#24D9FF]/12 text-[#24D9FF] shrink-0">
                        <RefreshCw className="w-3 h-3 animate-spin" aria-hidden="true" />
                        <span>{t.showcase.syncingBadge}</span>
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-slate-500 shrink-0">
                        {t.showcase.uiPreviewBadge}
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#070710] border border-white/8">
                    {preview.toolbarTabs.map((tab, tabIdx) => (
                      <div
                        key={tab}
                        className={`text-center py-1.5 px-1 rounded text-[11px] font-medium truncate ${
                          tabIdx === 0
                            ? 'bg-white/10 text-white'
                            : 'text-slate-400'
                        }`}
                      >
                        {tab}
                      </div>
                    ))}
                  </div>

                  {renderSportMiniUi(activeApp.slug)}
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-slate-400">
                    {preview.timelineLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      setMobileDetailsOpen((prev) => !prev);
                    }}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white rounded-lg border border-white/15 bg-white/[0.05] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#24D9FF]" />
                    <span>
                      {mobileDetailsOpen
                        ? t.showcase.hideDetails
                        : t.showcase.inspectDetails}
                    </span>
                  </button>

                  <span className="hidden lg:inline text-[11px] text-slate-400">
                    {t.showcase.hoverHint}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Hover-Activated Details Overlay */}
          <div
            className={`absolute inset-0 z-20 bg-[#070710]/92 backdrop-blur-md p-6 sm:p-10 flex flex-col justify-between transition-all duration-200 ${
              mobileDetailsOpen
                ? 'opacity-100 pointer-events-auto'
                : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <p
                    className="text-xs font-medium tracking-[0.18em] uppercase"
                    style={{ color: activeApp.accentHex }}
                  >
                    {activeApp.categoryLabel}
                  </p>
                  {activeApp.supportsMobileAndWeb && activeApp.availabilityLabel && (
                    <AvailabilityBadge
                      label={activeApp.availabilityLabel}
                      accentHex={activeApp.accentHex}
                      compact
                    />
                  )}
                </div>
                <h3 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-1">
                  {activeApp.name}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {activeApp.overview}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  setMobileDetailsOpen(false);
                }}
                className="lg:hidden px-3 py-2 text-xs font-medium text-slate-200 border border-white/15 rounded-lg cursor-pointer"
              >
                {t.showcase.close}
              </button>
            </div>

            <div className="my-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeApp.capabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="p-4 rounded-xl border border-white/10 bg-[#0D0E1B]"
                >
                  <p
                    className="text-[11px] font-medium uppercase tracking-wider"
                    style={{ color: activeApp.accentHex }}
                  >
                    {t.apps.statusLabels[cap.status]}
                  </p>
                  <p className="font-display text-lg font-bold text-white mt-1">
                    {cap.title}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                {t.showcase.builtFor} {activeApp.audience.join(' · ')}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={activeApp.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => triggerHaptic('tap')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wider uppercase text-slate-200 hover:text-white rounded-lg border border-white/15 hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.showcase.openLiveApp}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    onSelectApp(activeApp.slug);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                >
                  <span>{t.showcase.exploreApp}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 5-App Selector Strip */}
        <div
          role="tablist"
          aria-label={t.showcase.eyebrow}
          className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
        >
          {applications.map((app, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={app.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  triggerHaptic('select');
                  setMobileDetailsOpen(false);
                  setActiveIndex(index);
                }}
                className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                  isActive
                    ? 'border-white/25 bg-[#121426]'
                    : 'border-white/8 bg-[#0D0E1B]/60 hover:border-white/18 hover:bg-[#0D0E1B]'
                } ${syncPulseClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    0{index + 1}
                  </span>
                  <span
                    className="text-[11px] font-medium truncate"
                    style={{ color: app.accentHex }}
                  >
                    {t.apps.sportLabels[app.sport]}
                  </span>
                </div>
                <p className="font-display text-lg font-bold text-white mt-0.5 truncate">
                  {app.name}
                </p>
                <div
                  className="mt-2 h-[2px] w-full rounded-full transition-opacity"
                  style={{
                    backgroundColor: app.accentHex,
                    opacity: isActive ? 1 : 0.15,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
