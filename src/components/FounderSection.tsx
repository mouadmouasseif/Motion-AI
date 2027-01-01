import React, { useState } from 'react';
import {
  ArrowUpRight,
  Binary,
  BookOpen,
  Code2,
  Cpu,
  FileText,
  GraduationCap,
  Mail,
  Network,
  Terminal,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FOUNDER_WEBSITE } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { getApplications } from '../i18n/translations';
import { AppEmblem, MouadMark } from './BrandMark';

interface FounderSectionProps {
  onSelectApp?: (slug: string) => void;
}

const DOMAIN_ITEMS = [
  { icon: Terminal, en: 'C Programming', fr: 'Programmation C', color: '#3B82F6' },
  { icon: Code2, en: 'React / Next.js', fr: 'React / Next.js', color: '#24D9FF' },
  { icon: Cpu, en: 'Python & AI', fr: 'Python & IA', color: '#FACC15' },
  { icon: FileText, en: 'Office & Docs', fr: 'Word / Excel / PPT', color: '#FF6B1A' },
  { icon: Network, en: 'Networks & Security', fr: 'Réseaux & Sécurité', color: '#8D3CFF' },
  { icon: Binary, en: 'Algorithms', fr: 'Algorithmique', color: '#10B981' },
  { icon: GraduationCap, en: 'Sports Pedagogy', fr: 'TICE & Pédagogie', color: '#EC4899' },
  { icon: BookOpen, en: 'Courses & Guides', fr: 'Cours & Fiches PDF', color: '#EF4444' },
];

export const FounderSection: React.FC<FounderSectionProps> = ({ onSelectApp }) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [portraitFailed, setPortraitFailed] = useState(false);

  const applications = getApplications(language);

  return (
    <section
      id="founder"
      aria-label={isFr ? 'Fondateur et créateur' : 'Founder and creator'}
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#050814]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl border border-white/10 bg-[#040714] overflow-hidden shadow-2xl"
        >
          {/* Ambient radial glow accents matching the diagonal poster palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#24D9FF]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-[28rem] h-[28rem] rounded-full bg-[#8D3CFF]/12 blur-3xl"
          />

          {/* 1. TOP DIAGONAL HERO BANNER */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-white/10">
            {/* Left Identity & Pitch */}
            <div className="relative z-10 lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3.5">
                <MouadMark className="h-11 w-11 shrink-0" />
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[0.95] text-white">
                    Mouad{' '}
                    <span className="block text-[#24D9FF]">Mouasseif</span>
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.22em] text-slate-300">
                {isFr
                  ? 'Développeur · Enseignant · Coach · Athlète'
                  : 'Developer · Teacher · Coach · Athlete'}
              </p>

              <h3 className="mt-7 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[1.02] text-white text-balance">
                {isFr
                  ? 'Des solutions pour un impact réel'
                  : 'Solutions for real impact'}
              </h3>

              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
                {isFr
                  ? 'Je combine technologie, sport et éducation pour analyser, entraîner et construire un meilleur avenir.'
                  : 'Combining technology, sport, and education to analyze performance, coach smarter, and build a better tomorrow.'}
              </p>

              {/* Action buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <a
                  href="#applications"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#040714] bg-[#24D9FF] hover:bg-[#5ae4ff] rounded-full transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{isFr ? 'Projets' : 'Projects'}</span>
                </a>
                <a
                  href={FOUNDER_WEBSITE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white rounded-full border border-white/20 hover:border-[#24D9FF]/60 bg-white/[0.03] hover:bg-white/[0.08] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                >
                  <span>{isFr ? 'Portfolio' : 'Website'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#24D9FF]" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-200 hover:text-white rounded-full border border-white/20 hover:border-white/40 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF]"
                >
                  <span>{isFr ? 'Me contacter' : 'Contact'}</span>
                </a>
              </div>

              <a
                href="mailto:mouadmoussief@gmail.com"
                className="mt-6 inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-[#24D9FF] transition-colors w-fit"
              >
                <Mail className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                <span>mouadmoussief@gmail.com</span>
              </a>
            </div>

            {/* Center Portrait (Clean Cropped Poster Hero: Basketball + Mouad + Sailing) */}
            <div className="relative lg:col-span-4 min-h-[380px] sm:min-h-[440px] flex items-end justify-center overflow-hidden">
              {portraitFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-20 h-20 rounded-2xl border border-white/15 bg-[#0D0E1B] flex items-center justify-center mb-3">
                    <User className="w-9 h-9 text-slate-400" aria-hidden="true" />
                  </div>
                  <p className="font-display text-xl font-bold uppercase text-white">
                    Mouad Mouasseif
                  </p>
                </div>
              ) : (
                <img
                  src="/images/opt/mouad-portrait.webp"
                  alt="Mouad Mouasseif — Founder and Developer of MOTION AI"
                  width={410}
                  height={496}
                  loading="lazy"
                  decoding="async"
                  onError={() => setPortraitFailed(true)}
                  className="w-full h-full object-cover object-top select-none"
                />
              )}
              {/* Soft edge gradients blending portrait into left & right dark wings */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#040714] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#040714] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040714] via-[#040714]/40 to-transparent"
              />
            </div>

            {/* Right Poster Accent: Motto + Diagonal Rowing Visual + Pillars Quote */}
            <div className="relative lg:col-span-3 p-7 sm:p-8 lg:p-9 flex flex-col justify-between bg-[#040714]/80 border-t lg:border-t-0 lg:border-l border-white/5">
              <div className="text-left lg:text-right">
                <p className="font-display italic text-2xl sm:text-3xl font-semibold text-white leading-tight tracking-tight">
                  Be you,
                  <span className="block text-[#24D9FF]">Be different.</span>
                </p>
                <div
                  aria-hidden="true"
                  className="mt-2 h-0.5 w-24 lg:ml-auto bg-gradient-to-r from-[#24D9FF] to-[#8D3CFF] rounded-full"
                />
              </div>

              {/* Rowing accent panel completing Basketball / Sailing / Rowing triad */}
              <div className="my-6 relative rounded-xl overflow-hidden border border-white/10 aspect-[16/9] -skew-x-3 shadow-lg">
                <img
                  src="/images/opt/rowmotion-ai.webp"
                  alt="Rowing telemetry biomechanics visual"
                  width={640}
                  height={360}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center scale-110 skew-x-3"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#040714]/70 via-transparent to-[#24D9FF]/15"
                />
              </div>

              <div className="relative pl-4 border-l-2 border-[#24D9FF]/60">
                <p className="font-display text-sm uppercase tracking-[0.18em] leading-relaxed text-slate-200">
                  Sport
                  <br />
                  Technology
                  <br />
                  Education
                  <br />
                  <span className="text-[#24D9FF]">A better tomorrow</span>
                </p>
              </div>
            </div>
          </div>

          {/* 2. LES PROJETS MOTION AI — 5 TRANSPARENT OFFICIAL LOGOS */}
          <div className="px-6 sm:px-10 py-10 border-b border-white/10 bg-[#050A1B]/70">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="flex items-center gap-4 w-full max-w-md justify-center">
                <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-transparent to-[#24D9FF]/60" />
                <p className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.14em] text-white whitespace-nowrap">
                  {isFr ? 'Les Projets MOTION AI' : 'MOTION AI Projects'}
                </p>
                <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-transparent to-[#24D9FF]/60" />
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
                {isFr ? 'Analyse. Améliore. Gagne.' : 'Analyze. Improve. Win.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="group flex flex-col items-center justify-between text-center rounded-2xl border border-white/10 hover:border-[#24D9FF]/45 bg-[#070B1E]/90 p-4 sm:p-5 transition-colors"
                >
                  <div className="h-16 flex items-center justify-center mb-3">
                    <AppEmblem
                      slug={app.slug}
                      name={app.name}
                      accentHex={app.accentHex}
                      logoSrc={app.logoSrc}
                      logoLayout={app.logoLayout}
                      compact
                    />
                  </div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 leading-snug mb-3.5">
                    {app.shortTagline}
                  </p>
                  {onSelectApp ? (
                    <button
                      type="button"
                      onClick={() => onSelectApp(app.slug)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-medium text-white rounded-full border border-white/15 group-hover:border-[#24D9FF]/60 group-hover:bg-[#24D9FF]/10 transition-colors cursor-pointer"
                    >
                      <span>{isFr ? 'Découvrir' : 'Explore'}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#24D9FF]" />
                    </button>
                  ) : (
                    <a
                      href={app.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-medium text-white rounded-full border border-white/15 group-hover:border-[#24D9FF]/60 group-hover:bg-[#24D9FF]/10 transition-colors"
                    >
                      <span>{isFr ? 'Découvrir' : 'Explore'}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#24D9FF]" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 3. PEDAGOGICAL & TECHNICAL DOMAINS */}
          <div className="px-6 sm:px-10 py-9 border-b border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <p className="font-display text-lg font-bold uppercase tracking-[0.14em] text-white">
                  {isFr ? 'Ressources & Domaines Techniques' : 'Teaching & Tech Domains'}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isFr
                    ? 'Cours, ingénierie logicielle et sciences du sport pour apprendre et progresser'
                    : 'Engineering foundations, AI tooling, and sports science built for continuous progress'}
                </p>
              </div>
              <a
                href={FOUNDER_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white rounded-full border border-[#24D9FF]/45 hover:bg-[#24D9FF]/12 transition-colors w-fit whitespace-nowrap"
              >
                <span>{isFr ? 'Accéder aux ressources' : 'Visit Resources'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#24D9FF]" />
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {DOMAIN_ITEMS.map(({ icon: Icon, en, fr, color }) => (
                <div
                  key={en}
                  className="flex flex-col items-center text-center gap-2 rounded-xl border border-white/8 bg-[#080C1F] px-2.5 py-3.5 hover:border-white/20 transition-colors"
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center border border-white/10"
                    style={{ backgroundColor: `${color}18`, color }}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-200 leading-tight">
                    {isFr ? fr : en}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. SIGNATURE MOTTO FOOTER */}
          <div className="px-6 sm:px-10 py-6 bg-[#03050F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display italic text-xl sm:text-2xl text-white">
                “Discipline today,{' '}
                <span className="text-[#24D9FF]">results tomorrow.</span>”
              </p>
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-slate-400 mt-1">
                Mouad Mouasseif · Build · Teach · Coach · Inspire
              </p>
            </div>
            <a
              href={FOUNDER_WEBSITE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#24D9FF] hover:text-white transition-colors w-fit"
            >
              <span>mouadmouasseif.vercel.app</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
