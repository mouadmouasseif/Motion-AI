import React from 'react';
import { motion } from 'motion/react';
import { BrandValue } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getBrandValues } from '../i18n/translations';
import { CampaignVisual } from './BrandMark';
import { ParallaxLayer, ParallaxMedia } from './ParallaxLayer';

export const WhyMotionSection: React.FC = () => {
  const { language, t } = useLanguage();
  const values = getBrandValues(language);

  return (
    <section
      id="why-motion"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710] overflow-hidden"
    >
      <ParallaxLayer
        aria-hidden={true}
        offset={40}
        className="pointer-events-none absolute -left-24 bottom-12 w-[380px] h-[380px] rounded-full bg-[#24D9FF]/10 blur-[140px]"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.why.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.why.title}
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl">
              {t.why.subtitle}
            </p>

            <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
              {values.map((val: BrandValue, idx: number) => (
                <motion.div
                  key={val.index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#8D3CFF]">
                      {val.index}
                    </span>
                    <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                      {val.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-sm text-slate-300 leading-relaxed">
                    {val.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden border border-white/10 bg-[#0D0E1B]">
              <ParallaxMedia offset={20} scale={1.08} className="w-full h-full">
                <CampaignVisual
                  src="/images/opt/why-community.webp"
                  alt="Built for the Sports Community: Athletes, Coaches, Clubs, and Race Organizers"
                  title="Built for the Sports Community"
                  width={720}
                  height={900}
                  className="w-full h-full"
                  imgClassName="object-cover object-[50%_20%]"
                  scrim={false}
                />
              </ParallaxMedia>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-[#070710]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 z-10">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#24D9FF]">
                  {t.why.communityKicker}
                </p>
                <p className="font-display text-2xl font-bold uppercase text-white mt-1">
                  {t.why.communityLine}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
