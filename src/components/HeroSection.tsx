import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Smartphone, WifiOff } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { FOUNDER_WEBSITE, MotionApplication } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { AppEmblem, CampaignVisual } from './BrandMark';
import { TiltCard3D } from './TiltCard3D';

const HeroMotionField3D = lazy(() =>
  import('./three/HeroMotionField3D').then((m) => ({
    default: m.HeroMotionField3D,
  }))
);

interface HeroSectionProps {
  onExploreApplications: () => void;
  onDiscoverMotion: () => void;
  onSelectApp: (slug: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreApplications,
  onDiscoverMotion,
  onSelectApp,
}) => {
  const { language, t } = useLanguage();
  const applications = getApplications(language);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [enableDesktop3D, setEnableDesktop3D] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReduced) return;
    const mq = window.matchMedia('(min-width: 768px)');
    if (!mq.matches) return;
    const mount = () => setEnableDesktop3D(true);
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(mount, { timeout: 2200 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(mount, 800);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const gridY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, 56]
  );
  const purpleY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, 96]
  );
  const cyanY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, -64]
  );
  const visualY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, 34]
  );

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[92vh] flex flex-col justify-between pt-24 pb-10 overflow-hidden bg-[#070710]"
    >
      {/* Interactive 3D WebGL Biomechanics Trajectory Backdrop (desktop idle only) */}
      {enableDesktop3D && (
        <Suspense fallback={null}>
          <HeroMotionField3D />
        </Suspense>
      )}

      {/* Parallax atmospheric grid & radial purple / cyan depth field */}
      <motion.div
        aria-hidden="true"
        style={{ y: gridY, willChange: prefersReduced ? undefined : 'transform' }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0 motion-grid-bg opacity-50"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: purpleY, willChange: prefersReduced ? undefined : 'transform' }}
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.42, 0.62, 0.42], scale: [1, 1.05, 1] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full bg-[#8D3CFF]/22 blur-[130px]"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: cyanY, willChange: prefersReduced ? undefined : 'transform' }}
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.3, 0.5, 0.3], scale: [1, 1.06, 1] }
        }
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5,
        }}
        className="pointer-events-none absolute top-1/4 -right-40 w-[520px] h-[520px] rounded-full bg-[#24D9FF]/16 blur-[140px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 my-auto py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Proposition */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-5">
              {t.hero.eyebrow}
            </p>

            <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.5rem] font-extrabold uppercase tracking-tight leading-[0.95] text-white text-balance">
              {t.hero.headlinePrefix}{' '}
              <span className="bg-gradient-to-r from-[#8D3CFF] via-[#A96BFF] to-[#24D9FF] bg-clip-text text-transparent">
                {t.hero.headlineAccent}
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onExploreApplications();
                }}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] shadow-[0_0_32px_-4px_rgba(141,60,255,0.75)]"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('soft');
                  onDiscoverMotion();
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-200 hover:text-white rounded-lg border border-white/15 hover:border-[#24D9FF]/60 bg-white/[0.02] hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
              >
                <span>{t.hero.secondaryCta}</span>
                <ChevronDown className="w-4 h-4 text-[#24D9FF]" />
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
              <span>{t.hero.sportsRowing}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{t.hero.sportsBasketball}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{t.hero.sportsSailing}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <a
                href={FOUNDER_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#24D9FF] transition-colors"
              >
                {t.hero.foundedBy}
              </a>
            </div>
          </motion.div>

          {/* Right Column: Cinematic Multi-Sport Campaign Showcase with 3D Tilt & Parallax Depth */}
          <div className="lg:col-span-6 flex">
            <TiltCard3D maxTilt={2.2} className="w-full flex">
            <div className="relative w-full min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-white/12 bg-[#0D0E1B] shadow-[0_24px_80px_-24px_rgba(36,217,255,0.22)]">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#24D9FF]/60 to-transparent z-20"
              />
              <motion.div
                style={{
                  y: visualY,
                  scale: prefersReduced ? 1 : 1.07,
                  willChange: prefersReduced ? undefined : 'transform',
                }}
                className="w-full h-full"
              >
                <CampaignVisual
                  src="/images/opt/hero-ecosystem.webp"
                  srcSet="/images/opt/hero-ecosystem-sm.webp 560w, /images/opt/hero-ecosystem.webp 960w"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  alt="MOTION AI unified multi-sport ecosystem featuring sprinter, basketball, rowing, and sailing athletes"
                  title="MOTION AI"
                  priority
                  width={960}
                  height={717}
                  className="w-full h-full"
                  imgClassName="object-cover object-[50%_26%] scale-[1.03]"
                  scrim={false}
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-[#070710]/20 to-[#070710]/45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070710]/55 via-transparent to-[#070710]/35"
              />

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#24D9FF]">
                    {t.hero.visualKicker}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white mt-1">
                    {t.hero.visualTitle}
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
                  {t.hero.visualCount}
                </span>
              </div>
            </div>
            </TiltCard3D>
          </div>
        </div>
      </div>

      {/* Bottom Official 5-App Logo & Quick-Jump Strip */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 border-t border-white/10 pt-5">
          {applications.map((app: MotionApplication, idx: number) => (
            <button
              key={app.id}
              type="button"
              onClick={() => {
                triggerHaptic('select');
                onSelectApp(app.slug);
              }}
              className="group text-left p-3.5 rounded-xl border border-white/10 hover:border-white/25 bg-[#0D0E1B]/80 hover:bg-[#121426] transition-all duration-200 flex flex-col justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono text-[11px] tabular-nums text-slate-400">
                  0{idx + 1}
                </span>
                <span
                  className="text-[11px] font-medium truncate"
                  style={{ color: app.accentHex }}
                >
                  {t.apps.sportLabels[app.sport]}
                </span>
              </div>

              <div className="min-h-[48px] flex items-center">
                <AppEmblem
                  slug={app.slug}
                  name={app.name}
                  accentHex={app.accentHex}
                  logoSrc={app.logoSrc}
                  logoSurface={app.logoSurface}
                  logoLayout={app.logoLayout}
                  compact
                />
              </div>

              <div>
                <p className="font-display text-base font-bold tracking-wide text-white group-hover:text-[#24D9FF] transition-colors truncate">
                  {app.name}
                </p>
                {app.supportsMobileAndWeb && app.availabilityLabel ? (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-mono text-[#FF6B1A] truncate">
                    <Smartphone className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <Globe className="w-3 h-3 shrink-0" aria-hidden="true" />
                    {/offline|hors ligne/i.test(app.availabilityLabel) && (
                      <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-slate-300 truncate">{app.availabilityLabel}</span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-[10px] font-mono text-slate-400 truncate">
                    {language === 'fr' ? 'Application web' : 'Web App'}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
