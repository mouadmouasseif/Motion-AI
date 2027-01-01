import React, { useState } from 'react';
import { Eye, EyeOff, ScanLine } from 'lucide-react';
import { motion } from 'motion/react';
import { TechPillar } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getTechnologyPillars } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import { CampaignVisual } from './BrandMark';
import { ParallaxLayer, ParallaxMedia } from './ParallaxLayer';

export const TechnologySection: React.FC = () => {
  const { language, t } = useLanguage();
  const pillars = getTechnologyPillars(language);
  const [showVisionScan, setShowVisionScan] = useState(true);

  return (
    <section
      id="technology"
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710] overflow-hidden"
    >
      <ParallaxLayer
        aria-hidden={true}
        offset={45}
        className="pointer-events-none absolute right-0 top-20 w-[440px] h-[440px] rounded-full bg-[#8D3CFF]/12 blur-[140px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch mb-14">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8D3CFF] mb-3">
              {t.technology.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.technology.title}
            </h2>

            {/* Official Brand Manifestos from Image 1 */}
            <div className="mt-5 pl-4 border-l-2 border-[#24D9FF]/60 space-y-1">
              <p className="font-mono text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-white">
                {t.technology.manifestoMain}
              </p>
              <p className="text-xs sm:text-sm text-[#24D9FF]">
                {t.technology.manifestoSub}
              </p>
            </div>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.technology.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>
                <strong className="text-[#24D9FF] font-medium">
                  {t.technology.legendCoreTitle}
                </strong>{' '}
                {t.technology.legendCoreDesc}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>
                <strong className="text-[#A96BFF] font-medium">
                  {t.technology.legendDevTitle}
                </strong>{' '}
                {t.technology.legendDevDesc}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>
                <strong className="text-slate-300 font-medium">
                  {t.technology.legendPlannedTitle}
                </strong>{' '}
                {t.technology.legendPlannedDesc}
              </span>
            </div>
          </div>

          {/* Right Column: Image 1 Sprinter Visual + Interactive AI Vision Scan Toggle */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative w-full min-h-[320px] sm:min-h-[380px] flex-1 rounded-2xl overflow-hidden border border-white/12 bg-[#0D0E1B]">
              <ParallaxMedia offset={18} scale={1.06} className="w-full h-full">
                <CampaignVisual
                  src="/images/opt/tech-sprinter.webp"
                  alt="MOTION AI — SPORTS. TECHNOLOGY. INTELLIGENCE. Sprinter pose analysis visual"
                  title="SPORTS. TECHNOLOGY. INTELLIGENCE."
                  accentHex="#24D9FF"
                  width={720}
                  height={894}
                  className="w-full h-full"
                  imgClassName="object-cover object-center"
                  scrim={false}
                />
              </ParallaxMedia>

              {/* Subtle Atmospheric Scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070710]/90 via-[#070710]/15 to-[#070710]/40"
              />

              {/* Interactive MediaPipe Skeleton Keypoints & Vector SVG Overlay */}
              {showVisionScan && (
                <svg
                  viewBox="0 0 400 440"
                  preserveAspectRatio="xMidYMid slice"
                  className="pointer-events-none absolute inset-0 w-full h-full z-10"
                  aria-hidden="true"
                >
                  {/* Corner AI Tracking Reticle Brackets */}
                  <g stroke="#24D9FF" strokeWidth="1.6" fill="none" opacity="0.85">
                    <path d="M 48 164 L 48 148 L 64 148" />
                    <path d="M 352 164 L 352 148 L 336 148" />
                    <path d="M 48 312 L 48 328 L 64 328" />
                    <path d="M 352 312 L 352 328 L 336 328" />
                  </g>

                  {/* Biomechanical Kinetic Limb Vectors */}
                  <g stroke="#24D9FF" strokeWidth="2.1" fill="none" strokeLinecap="round">
                    {/* Back arm -> shoulder -> front arm */}
                    <polyline points="132,174 182,162 234,174 264,218 298,224 324,186" />
                    {/* Spine & hips */}
                    <line x1="234" y1="174" x2="180" y2="232" stroke="#A96BFF" strokeWidth="2.2" />
                    {/* Trail leg */}
                    <polyline points="180,232 130,292 78,342" />
                    {/* Drive leg */}
                    <polyline points="180,232 254,274 186,320" />
                  </g>

                  {/* Keypoint Angle Callout */}
                  <g>
                    <path
                      d="M 196 242 A 22 22 0 0 1 206 226"
                      fill="none"
                      stroke="#FF6B1A"
                      strokeWidth="1.6"
                    />
                    <text
                      x="208"
                      y="240"
                      fill="#24D9FF"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      118°
                    </text>
                    <text
                      x="258"
                      y="268"
                      fill="#A96BFF"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      94°
                    </text>
                  </g>

                  {/* Glowing Keypoint Nodes */}
                  {[
                    [132, 174],
                    [182, 162],
                    [234, 174],
                    [264, 218],
                    [298, 224],
                    [324, 186],
                    [180, 232],
                    [130, 292],
                    [78, 342],
                    [254, 274],
                    [186, 320],
                  ].map(([cx, cy], idx) => (
                    <g key={idx}>
                      <circle cx={cx} cy={cy} r="6.5" fill="rgba(36, 217, 255, 0.25)" />
                      <circle
                        cx={cx}
                        cy={cy}
                        r="3.2"
                        fill={idx === 6 ? '#A96BFF' : '#24D9FF'}
                        stroke="#FFFFFF"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                </svg>
              )}

              {/* Interactive Top Control Bar inside Visual Card */}
              <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/12 bg-[#070710]/90 text-[10px] font-mono uppercase tracking-wider text-slate-200">
                  <ScanLine className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                  <span>{t.technology.scanTitle}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('select');
                    setShowVisionScan((prev) => !prev);
                  }}
                  aria-pressed={showVisionScan}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                    showVisionScan
                      ? 'border-[#24D9FF]/60 bg-[#070710]/95 text-[#24D9FF]'
                      : 'border-white/20 bg-[#070710]/90 text-slate-200 hover:text-white'
                  }`}
                >
                  {showVisionScan ? (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {showVisionScan
                      ? t.technology.scanToggleOn
                      : t.technology.scanToggleOff}
                  </span>
                </button>
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-3 border-t border-white/10 bg-[#070710]/88 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#24D9FF] truncate">
                  {showVisionScan
                    ? t.technology.scanJointsLabel
                    : t.technology.manifestoSub}
                </span>
                <span className="font-mono text-[10px] text-slate-400 shrink-0">
                  MOTION AI
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Technical Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((pillar: TechPillar, idx: number) => {
            const statusColor =
              pillar.status === 'Core Focus'
                ? 'text-[#24D9FF]'
                : pillar.status === 'In Development'
                ? 'text-[#A96BFF]'
                : 'text-slate-400';

            return (
              <motion.div
                key={pillar.index}
                id={`tech-pillar-${pillar.index}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="scroll-mt-24 p-6 sm:p-7 rounded-2xl border border-white/10 bg-[#0D0E1B] flex flex-col justify-between target:border-[#24D9FF]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className="font-mono tabular-nums text-slate-400">
                      {pillar.index}
                    </span>
                    <span className={`font-medium ${statusColor}`}>
                      {t.apps.statusLabels[pillar.status]}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white mt-3">
                    {pillar.index}. {pillar.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>

                <ul className="mt-6 pt-4 border-t border-white/8 space-y-1.5 text-xs text-slate-400">
                  {pillar.focusAreas.map((area) => (
                    <li key={area} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="text-[#24D9FF] font-mono"
                      >
                        —
                      </span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Field Stack & Compliance Proof Strip */}
        <div className="mt-14 pt-12 border-t border-white/10">
          <div className="mb-8">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-2">
              {t.technology.stackEyebrow}
            </p>
            <h3 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight text-white">
              {t.technology.stackTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.technology.stackItems.map((item) => (
              <div
                key={item.code}
                className="p-5 rounded-xl border border-white/10 bg-[#0B0C18] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-slate-400">{item.code}</span>
                    <span className="text-[#24D9FF] truncate">{item.tag}</span>
                  </div>
                  <h4 className="font-display text-xl font-bold uppercase tracking-wide text-white mt-2.5">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
