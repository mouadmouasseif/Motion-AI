import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { FOUNDER_WEBSITE, MotionApplication } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { AppEmblem, AvailabilityBadge, CampaignVisual } from './BrandMark';
import { InteractiveAppSandbox } from './InteractiveAppSandbox';
import { BiomechanicsAnalysisSection } from './BiomechanicsAnalysisSection';
import { AIVisionScanModule } from './AIVisionScanModule';

interface ApplicationDetailPageProps {
  application: MotionApplication;
  onBackHome: () => void;
  onSelectApp: (slug: string) => void;
  onContactApp: () => void;
}

export const ApplicationDetailPage: React.FC<ApplicationDetailPageProps> = ({
  application,
  onBackHome,
  onSelectApp,
  onContactApp,
}) => {
  const { language, t } = useLanguage();
  const pageRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [syncedPhase, setSyncedPhase] = useState<{
    value: number;
    stamp: number;
  } | null>(null);

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });
  const scaleX = prefersReduced ? scrollYProgress : smoothProgress;

  const otherApps = getApplications(language).filter(
    (item) => item.slug !== application.slug
  );

  return (
    <main ref={pageRef} className="relative pt-20 pb-20 bg-[#070710] min-h-screen">
      {/* Thin glowing cyan reading progress indicator fixed at viewport top */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[55] h-[2.5px] bg-white/[0.04]"
      >
        <motion.div
          style={{
            scaleX,
            transformOrigin: '0% 50%',
            willChange: 'transform',
          }}
          className="h-full w-full bg-gradient-to-r from-[#8D3CFF]/80 via-[#24D9FF] to-[#24D9FF] shadow-[0_0_14px_rgba(36,217,255,0.9),0_0_4px_rgba(36,217,255,0.95)]"
        />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] rounded py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToEcosystem}</span>
        </button>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="flex flex-wrap items-center gap-3">
              <p
                className="text-xs font-medium tracking-[0.2em] uppercase"
                style={{ color: application.accentHex }}
              >
                {application.categoryLabel}
              </p>
              {application.supportsMobileAndWeb && application.availabilityLabel && (
                <AvailabilityBadge
                  label={application.availabilityLabel}
                  accentHex={application.accentHex}
                />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <AppEmblem
                slug={application.slug}
                name={application.name}
                accentHex={application.accentHex}
                logoSrc={application.logoSrc}
                logoSurface={application.logoSurface}
                logoLayout={application.logoLayout}
              />
              <div>
                <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[0.95]">
                  {application.name}
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  {application.shortTagline}
                </p>
              </div>
            </div>

            <p className="mt-6 text-base sm:text-lg text-slate-200 leading-relaxed">
              {application.overview}
            </p>

            {application.supportsMobileAndWeb && application.availabilityDetail && (
              <p className="mt-4 text-sm text-[#FF6B1A] font-medium">
                {application.availabilityDetail}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={application.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic('tap')}
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold tracking-wider uppercase text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] shadow-[0_0_24px_-4px_rgba(141,60,255,0.6)]"
              >
                <span>
                  {t.detail.launchPrefix} {application.name}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onContactApp();
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium tracking-wider uppercase text-slate-200 hover:text-white rounded-lg border border-white/15 hover:border-white/30 bg-white/[0.02] hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
              >
                <span>
                  {t.detail.contactPrefix} {application.name}
                </span>
              </button>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span>{t.detail.ecosystemLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{application.releaseStage}</span>
              <span aria-hidden="true">·</span>
              <a
                href={FOUNDER_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#24D9FF] transition-colors underline underline-offset-4 decoration-white/20"
              >
                {t.detail.developedBy}
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
            className="lg:col-span-6 flex"
          >
            <div className="relative w-full min-h-[340px] sm:min-h-[420px] rounded-2xl overflow-hidden border border-white/12 bg-[#0D0E1B]">
              <CampaignVisual
                src={application.heroImage}
                alt={application.heroImageAlt}
                title={application.name}
                accentHex={application.accentHex}
                className="w-full h-full"
                imgClassName="object-cover object-center"
                scrim={false}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-[#070710]/15 to-transparent"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-7 rounded-2xl border border-white/10 bg-[#0D0E1B]">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
              {t.detail.contextEyebrow}
            </p>
            <h2 className="font-display text-2xl font-bold uppercase text-white mt-2">
              {t.detail.challengeTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              {application.problemStatement}
            </p>
          </div>

          <div className="p-7 rounded-2xl border border-white/10 bg-[#0D0E1B]">
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: application.accentHex }}
            >
              {t.detail.approachEyebrow}
            </p>
            <h2 className="font-display text-2xl font-bold uppercase text-white mt-2">
              {t.detail.approachTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              {application.solutionApproach}
            </p>
          </div>
        </div>
      </section>

      <InteractiveAppSandbox application={application} />

      <AIVisionScanModule
        application={application}
        onSyncPhase={(value) => {
          setSyncedPhase({ value, stamp: Date.now() });
          const el = document.getElementById('biomechanics');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      />

      <BiomechanicsAnalysisSection
        application={application}
        syncedPhase={syncedPhase}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#24D9FF]">
              {t.detail.capabilitiesEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-1">
              {t.detail.capabilitiesTitle}
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            {t.detail.designedFor} {application.audience.join(', ')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {application.capabilities.map((cap) => (
            <div
              key={cap.title}
              className="p-6 rounded-2xl border border-white/10 bg-[#0D0E1B] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: application.accentHex }}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                      {cap.title}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-slate-400 shrink-0">
                    {t.apps.statusLabels[cap.status]}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8D3CFF]">
          {t.detail.workflowEyebrow}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-1 mb-8">
          {t.detail.workflowTitlePrefix} {application.name}{' '}
          {t.detail.workflowTitleSuffix}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {application.workflowSteps.map((step) => (
            <div
              key={step.step}
              className="p-6 rounded-2xl border border-white/10 bg-[#0D0E1B]"
            >
              <span
                className="font-mono text-xs tabular-nums"
                style={{ color: application.accentHex }}
              >
                {step.step}
              </span>
              <h3 className="font-display text-xl font-bold uppercase text-white mt-2">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              {t.detail.exploreOthers}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {otherApps.map((other) => (
            <button
              key={other.id}
              type="button"
              onClick={() => {
                triggerHaptic('select');
                onSelectApp(other.slug);
              }}
              className="group text-left p-5 rounded-xl border border-white/10 hover:border-white/25 bg-[#0D0E1B] hover:bg-[#121426] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
            >
              <p
                className="text-[11px] font-medium uppercase tracking-wider"
                style={{ color: other.accentHex }}
              >
                {t.apps.sportLabels[other.sport]}
              </p>
              <p className="font-display text-xl font-bold text-white group-hover:text-[#24D9FF] transition-colors mt-1">
                {other.name}
              </p>
              <div className="mt-3 inline-flex items-center gap-1 text-xs text-slate-400 group-hover:text-white transition-colors">
                <span>{t.detail.viewApp}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            {application.name} — {t.detail.partOfEcosystem}
          </span>
          <a
            href={FOUNDER_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-[#24D9FF] transition-colors"
          >
            {t.detail.developedBy}
          </a>
        </div>
      </section>
    </main>
  );
};
