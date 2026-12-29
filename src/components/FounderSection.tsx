import React, { useState } from 'react';
import { ArrowUpRight, User } from 'lucide-react';
import { motion } from 'motion/react';
import { FOUNDER_WEBSITE } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandMark, MouadMark } from './BrandMark';
import { ParallaxMedia } from './ParallaxLayer';

export const FounderSection: React.FC = () => {
  const { t } = useLanguage();
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section
      id="founder"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-white/10 bg-[#0D0E1B] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          {/* Left: Official Founder Ecosystem Portrait */}
          <div className="lg:col-span-5 relative min-h-[460px] sm:min-h-[540px] bg-[#04050D] border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden flex flex-col justify-end">
            {portraitFailed ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-24 h-24 rounded-2xl border border-white/15 bg-[#0D0E1B] flex items-center justify-center mb-4">
                  <User className="w-10 h-10 text-slate-400" aria-hidden="true" />
                </div>
                <p className="font-display text-2xl font-bold uppercase text-white">
                  Mouad Mouasseif
                </p>
              </div>
            ) : (
              <ParallaxMedia
                offset={10}
                scale={1.03}
                className="absolute inset-0 w-full h-full flex items-center justify-center p-3 sm:p-4"
              >
                <img
                  src="/assets/aistudio/ChatGPT_Image_28_sept._2026__00_37_07_c1cf28cf.png"
                  alt="Mouad Mouasseif, Founder and Creator of MOTION AI ecosystem"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="w-full h-full object-contain object-center"
                />
              </ParallaxMedia>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#04050D] via-[#04050D]/45 to-transparent"
            />
          </div>

          {/* Right: Founder Bio, Personal Website & Attribution */}
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8D3CFF]">
                  {t.founder.eyebrow}
                </p>
                <a
                  href={FOUNDER_WEBSITE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24D9FF] hover:text-white transition-colors"
                >
                  <span>mouadmouasseif.vercel.app</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex items-center gap-3.5">
                <MouadMark className="h-9 w-9 shrink-0" />
                <div>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02]">
                    Mouad Mouasseif
                  </h2>
                  <p className="mt-1 text-sm sm:text-base font-medium text-[#24D9FF]">
                    {t.founder.role}
                  </p>
                </div>
              </div>

              <p className="mt-6 text-base sm:text-lg text-slate-200 leading-relaxed">
                {t.founder.bio1}
              </p>

              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
                {t.founder.bio2}
              </p>

              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    {t.founder.focusLabel}
                  </p>
                  <p className="text-slate-200 font-medium mt-1">
                    {t.founder.focusValue}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    {t.founder.engineeringLabel}
                  </p>
                  <p className="text-slate-200 font-medium mt-1">
                    {t.founder.engineeringValue}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    {t.founder.sportsLabel}
                  </p>
                  <p className="text-slate-200 font-medium mt-1">
                    {t.founder.sportsValue}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <a
                  href={FOUNDER_WEBSITE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white rounded-lg border border-white/15 hover:border-[#24D9FF]/60 bg-white/[0.03] hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                >
                  <span>{t.founder.visitWebsite}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#24D9FF]" />
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <BrandMark variant="full" size="sm" />
                <div className="text-xs border-l border-white/10 pl-4">
                  <p className="text-slate-300 font-medium">
                    {t.founder.signatureLine}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    mouadmouasseif.vercel.app
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
