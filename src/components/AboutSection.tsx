import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandMark, CampaignVisual } from './BrandMark';
import { ParallaxLayer, ParallaxMedia } from './ParallaxLayer';

export const AboutSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section
      id="ecosystem"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710] overflow-hidden"
    >
      <ParallaxLayer
        aria-hidden={true}
        offset={48}
        className="pointer-events-none absolute -left-32 top-1/3 w-[420px] h-[420px] rounded-full bg-[#24D9FF]/10 blur-[140px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left: Campaign Visual Frame */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden border border-white/10 bg-[#0D0E1B]">
              <ParallaxMedia offset={22} scale={1.09} className="w-full h-full">
                <CampaignVisual
                  src="/images/opt/about-runner.webp"
                  alt="MOTION AI central sprinter visual framed by diagonal cyan and violet motion beams"
                  title="MOTION AI"
                  width={640}
                  height={785}
                  className="w-full h-full"
                  imgClassName="object-cover object-center"
                  scrim={false}
                />
              </ParallaxMedia>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710] via-transparent to-[#070710]/30"
              />
            </div>
          </motion.div>

          {/* Right: Brand Vision & Unified Architecture */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <div className="mb-5">
              <BrandMark variant="full" size="md" />
            </div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8D3CFF] mb-3">
              {t.about.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.about.title}
            </h2>

            <p className="mt-6 text-lg text-slate-200 leading-relaxed max-w-2xl">
              {t.about.lead}
            </p>

            <p className="mt-4 text-base text-slate-400 leading-relaxed max-w-2xl">
              {t.about.body}
            </p>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-white/10">
              <div>
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {t.about.pillar1Title}
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {t.about.pillar1Body}
                </p>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {t.about.pillar2Title}
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {t.about.pillar2Body}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Visual Ecosystem Map Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 rounded-2xl overflow-hidden border border-white/10 bg-[#0D0E1B] grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF]">
              {t.about.mapEyebrow}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mt-2">
              {t.about.mapTitle}
            </h3>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.about.mapBody}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="text-[#24D9FF] font-medium">RowMotion AI</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#8D3CFF] font-medium">RowMotion RACE</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#FF6B1A] font-medium">BasketMotion AI</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#24D9FF] font-medium">SailMotion AI</span>
              <span aria-hidden="true">/</span>
              <span className="text-[#24D9FF] font-medium">SailMotion RACE</span>
            </div>
          </div>
          <div className="lg:col-span-6 min-h-[280px] sm:min-h-[340px]">
            <ParallaxMedia offset={18} scale={1.08} className="w-full h-full">
              <CampaignVisual
                src="/images/opt/about-ecosystem.webp"
                alt="MOTION AI unified ecosystem visual connecting basketball, rowing, sprinting, and sailing"
                title="One Brand. Five Tools."
                width={800}
                height={597}
                className="w-full h-full"
                imgClassName="object-cover object-center"
                scrim={false}
              />
            </ParallaxMedia>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
