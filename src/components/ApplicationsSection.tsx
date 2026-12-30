import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { MotionApplication, SportCategory } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { AppEmblem, AvailabilityBadge, CampaignVisual } from './BrandMark';
import { ParallaxMedia } from './ParallaxLayer';
import { TiltCard3D } from './TiltCard3D';

interface ApplicationsSectionProps {
  onSelectApp: (slug: string) => void;
}

type FilterOption = 'All' | SportCategory;

export const ApplicationsSection: React.FC<ApplicationsSectionProps> = ({
  onSelectApp,
}) => {
  const { language, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const applications = getApplications(language);

  const filterOptions: { label: string; value: FilterOption }[] = [
    { label: t.apps.filterAll, value: 'All' },
    { label: t.apps.sportLabels.Rowing, value: 'Rowing' },
    { label: t.apps.sportLabels.Basketball, value: 'Basketball' },
    { label: t.apps.sportLabels.Sailing, value: 'Sailing' },
  ];

  const filteredApps =
    activeFilter === 'All'
      ? applications
      : applications.filter((app) => app.sport === activeFilter);

  return (
    <section
      id="applications"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.apps.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.apps.title}
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl">
              {t.apps.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.apps.eyebrow}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B] self-start lg:self-auto"
          >
            {filterOptions.map((opt) => {
              const active = activeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    triggerHaptic('select');
                    setActiveFilter(opt.value);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                    active
                      ? 'bg-[#8D3CFF] text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-8">
          {filteredApps.map((app: MotionApplication, index: number) => {
            const reversed = index % 2 === 1;
            return (
              <TiltCard3D key={app.id} maxTilt={1.6}>
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="group rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 bg-[#0D0E1B] transition-colors grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div
                  className={`lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] overflow-hidden ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <ParallaxMedia offset={18} scale={1.08} className="w-full h-full">
                    <CampaignVisual
                      src={app.heroImage}
                      alt={app.heroImageAlt}
                      title={app.name}
                      accentHex={app.accentHex}
                      className="w-full h-full"
                      imgClassName="object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                      scrim={false}
                    />
                  </ParallaxMedia>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0E1B] via-[#0D0E1B]/20 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${app.accentHex}, transparent)`,
                    }}
                  />
                </div>

                <div
                  className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between ${
                    reversed ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="text-xs font-medium tracking-[0.16em] uppercase"
                        style={{ color: app.accentHex }}
                      >
                        {app.categoryLabel}
                      </p>
                      {app.supportsMobileAndWeb && app.availabilityLabel && (
                        <AvailabilityBadge
                          label={app.availabilityLabel}
                          accentHex={app.accentHex}
                          compact
                        />
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <AppEmblem
                        slug={app.slug}
                        name={app.name}
                        accentHex={app.accentHex}
                        logoSrc={app.logoSrc}
                        logoSurface={app.logoSurface}
                        logoLayout={app.logoLayout}
                      />
                      <div>
                        <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                          {app.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {app.shortTagline}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                      {app.summary}
                    </p>

                    <div className="mt-6 pt-6 border-t border-white/10">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
                        {t.apps.keyCapabilities}
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                        {app.capabilities.map((cap) => (
                          <li
                            key={cap.title}
                            className="flex items-start gap-2.5 text-sm text-slate-200"
                          >
                            <CheckCircle2
                              className="w-4 h-4 mt-0.5 shrink-0"
                              style={{ color: app.accentHex }}
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-medium text-white">
                                {cap.title}
                              </span>
                              <span className="text-xs text-slate-400 ml-1.5">
                                ({t.apps.statusLabels[cap.status]})
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-5 border-t border-white/8 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-slate-400">
                      {app.audience.join(' · ')}
                    </span>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={app.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => triggerHaptic('tap')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium tracking-wider uppercase text-slate-200 hover:text-white rounded-lg border border-white/12 hover:border-white/25 bg-transparent hover:bg-white/[0.04] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                      >
                        <span>{t.apps.openApp}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          onSelectApp(app.slug);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] hover:border-white/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                      >
                        <span>{t.apps.exploreApp}</span>
                        <ArrowUpRight
                          className="w-4 h-4"
                          style={{ color: app.accentHex }}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
              </TiltCard3D>
            );
          })}
        </div>
      </div>
    </section>
  );
};
