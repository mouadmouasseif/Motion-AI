import React, { useMemo, useState } from 'react';
import { Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerHaptic } from '../utils/haptics';

type PartnerCategory = 'all' | 'federations' | 'water' | 'basketball';

interface PartnerEntry {
  id: string;
  name: string;
  subtitleEn: string;
  subtitleFr: string;
  category: Exclude<PartnerCategory, 'all'>;
  categoryLabelEn: string;
  categoryLabelFr: string;
  teamsEn: string;
  teamsFr: string;
  logoSrc?: string;
  accentHex: string;
  featured?: boolean;
}

const PARTNERS: PartnerEntry[] = [
  // Federations
  {
    id: 'frmaviron',
    name: 'FRMAVIRON',
    subtitleEn: "Fédération Royale Marocaine d'Aviron",
    subtitleFr: "Fédération Royale Marocaine d'Aviron",
    category: 'federations',
    categoryLabelEn: 'National Federation',
    categoryLabelFr: 'Fédération Nationale',
    teamsEn: 'Rowing · Pilot Data Partner',
    teamsFr: 'Aviron · Partenaire données pilotes',
    logoSrc: '/assets/aistudio/federation_maroc_aviron_554c005a.png',
    accentHex: '#24D9FF',
    featured: true,
  },
  {
    id: 'frm-voile',
    name: 'FRM Voile',
    subtitleEn: 'Fédération Royale Marocaine de Voile',
    subtitleFr: 'Fédération Royale Marocaine de Voile',
    category: 'federations',
    categoryLabelEn: 'National Federation',
    categoryLabelFr: 'Fédération Nationale',
    teamsEn: 'Sailing · Regatta & ILCA Testing',
    teamsFr: 'Voile · Tests régates & ILCA',
    logoSrc: '/assets/aistudio/t_l_chargement_6b2816ea.png',
    accentHex: '#A96BFF',
    featured: true,
  },
  // Rowing & Sailing Clubs
  {
    id: 'olympique-marocain',
    name: 'Olympique Marocain',
    subtitleEn: 'Founded 1919 · Rabat',
    subtitleFr: 'Fondé en 1919 · Rabat',
    category: 'water',
    categoryLabelEn: 'Rowing & Sailing',
    categoryLabelFr: 'Aviron & Voile',
    teamsEn: 'Rowing & Sailing Squads',
    teamsFr: 'Équipes Aviron & Voile',
    logoSrc: '/assets/aistudio/OM_maroccain_ce33230b.png',
    accentHex: '#24D9FF',
  },
  {
    id: 'stade-marocain',
    name: 'Stade Marocain',
    subtitleEn: 'Founded 1919 · Rabat',
    subtitleFr: 'Fondé en 1919 · Rabat',
    category: 'water',
    categoryLabelEn: 'Rowing & Sailing',
    categoryLabelFr: 'Aviron & Voile',
    teamsEn: 'Rowing & Sailing Squads',
    teamsFr: 'Équipes Aviron & Voile',
    logoSrc: '/assets/aistudio/stade_maroccain_6ef7d7b2.png',
    accentHex: '#24D9FF',
  },
  {
    id: 'cnpr',
    name: 'Club Nautique Plage de Rabat',
    subtitleEn: 'C.N.P.R · Rabat Coast',
    subtitleFr: 'C.N.P.R · Plage de Rabat',
    category: 'water',
    categoryLabelEn: 'Rowing & Sailing',
    categoryLabelFr: 'Aviron & Voile',
    teamsEn: 'Coastal Rowing & Sailing',
    teamsFr: 'Aviron & Voile Côtière',
    logoSrc: '/assets/aistudio/cnpr_8bee5c0c.png',
    accentHex: '#24D9FF',
  },
  {
    id: 'caploisir',
    name: 'CapLoisir',
    subtitleEn: 'Water Sports & Sailing Center',
    subtitleFr: 'Base Nautique & Voile',
    category: 'water',
    categoryLabelEn: 'Rowing & Sailing',
    categoryLabelFr: 'Aviron & Voile',
    teamsEn: 'Rowing & Sailing Testing',
    teamsFr: 'Tests Aviron & Voile',
    accentHex: '#24D9FF',
  },
  // Basketball Clubs
  {
    id: 'fus-basketball',
    name: 'FUS Basketball',
    subtitleEn: 'Fath Union Sport · Est. 1946',
    subtitleFr: 'Fath Union Sport · Fondé en 1946',
    category: 'basketball',
    categoryLabelEn: 'Basketball',
    categoryLabelFr: 'Basketball',
    teamsEn: 'Women & Men Squads',
    teamsFr: 'Équipes Féminine & Masculine',
    logoSrc: '/assets/aistudio/fus_51f4d657.png',
    accentHex: '#FF6B1A',
  },
  {
    id: 'msr-basketball',
    name: 'MSR Basketball',
    subtitleEn: 'Maghreb Sportif de Rabat · Est. 1945',
    subtitleFr: 'Maghreb Sportif de Rabat · Fondé en 1945',
    category: 'basketball',
    categoryLabelEn: 'Basketball',
    categoryLabelFr: 'Basketball',
    teamsEn: 'Men & Women Squads',
    teamsFr: 'Équipes Masculine & Féminine',
    logoSrc: '/assets/aistudio/msrlogo_eab5ca96.png',
    accentHex: '#FF6B1A',
  },
  {
    id: 'as-sale-basketball',
    name: 'AS Salé Basketball',
    subtitleEn: 'Association Sportive de Salé · Est. 1928',
    subtitleFr: 'Association Sportive de Salé · Fondée en 1928',
    category: 'basketball',
    categoryLabelEn: 'Basketball',
    categoryLabelFr: 'Basketball',
    teamsEn: 'Women & Men Squads',
    teamsFr: 'Équipes Féminine & Masculine',
    logoSrc: '/assets/aistudio/t_l_chargement__1__295bc8c2.jpeg',
    accentHex: '#FF6B1A',
  },
];

const PartnerCrest: React.FC<{ partner: PartnerEntry; large?: boolean }> = ({
  partner,
  large = false,
}) => {
  const [failed, setFailed] = useState(false);
  const boxSize = large ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-16 h-16 sm:w-20 sm:h-20';

  if (!partner.logoSrc || failed) {
    return (
      <div
        className={`${boxSize} rounded-xl border border-white/15 bg-[#070710] flex flex-col items-center justify-center shrink-0 p-2 text-center`}
      >
        <Compass className="w-6 h-6 text-[#24D9FF]" aria-hidden="true" />
        <span className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-slate-300 leading-tight">
          Cap
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} rounded-xl bg-white p-2 flex items-center justify-center shrink-0 overflow-hidden shadow-sm`}
    >
      <img
        src={partner.logoSrc}
        alt={`${partner.name} official logo`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
};

export const PartnersSection: React.FC = () => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [activeCategory, setActiveCategory] = useState<PartnerCategory>('all');

  const tabs: { id: PartnerCategory; label: string }[] = [
    { id: 'all', label: isFr ? 'Tous les partenaires' : 'All Partners' },
    { id: 'federations', label: isFr ? 'Fédérations' : 'Federations' },
    { id: 'water', label: isFr ? 'Aviron & Voile' : 'Rowing & Sailing' },
    { id: 'basketball', label: 'Basketball' },
  ];

  const filtered = useMemo(
    () =>
      activeCategory === 'all'
        ? PARTNERS
        : PARTNERS.filter((p) => p.category === activeCategory),
    [activeCategory]
  );

  const federations = filtered.filter((p) => p.category === 'federations');
  const clubs = filtered.filter((p) => p.category !== 'federations');

  return (
    <section
      id="partners"
      aria-label={isFr ? 'Collaborations & Partenaires de Test' : 'Collaborations & Pilot Testing Partners'}
      className="relative py-20 sm:py-28 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {isFr ? 'Collaborations & Tests Terrain' : 'Collaborations & Test Data'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {isFr
                ? 'Fédérations & Clubs Partenaires.'
                : 'Trusted by Federations & Leading Clubs.'}
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl">
              {isFr
                ? 'Données de référence et validation terrain réalisées en collaboration avec les fédérations nationales et clubs d’aviron, de voile et de basketball au Maroc.'
                : 'Test data collection and field validation conducted in collaboration with national federations and premier rowing, sailing, and basketball clubs.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isFr ? 'Filtrer les partenaires' : 'Filter partners'}
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-white/10 bg-[#0D0E1B] self-start lg:self-auto"
          >
            {tabs.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerHaptic('select');
                    setActiveCategory(tab.id);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#8D3CFF] text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          {/* National Federations Row */}
          {federations.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {federations.map((partner) => (
                <div
                  key={partner.id}
                  className="flex items-center gap-5 p-6 rounded-2xl border border-white/12 bg-[#0D0E1B] hover:border-white/25 transition-colors"
                >
                  <PartnerCrest partner={partner} large />
                  <div className="min-w-0">
                    <p
                      className="text-xs font-medium uppercase tracking-[0.16em]"
                      style={{ color: partner.accentHex }}
                    >
                      {isFr ? partner.categoryLabelFr : partner.categoryLabelEn}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white mt-0.5 leading-tight">
                      {partner.name}
                    </h3>
                    <p className="text-sm text-slate-300 mt-1">
                      {isFr ? partner.subtitleFr : partner.subtitleEn}
                    </p>
                    <p className="text-xs font-mono text-slate-400 mt-2">
                      {isFr ? partner.teamsFr : partner.teamsEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Partner Clubs Grid */}
          {clubs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {clubs.map((partner) => (
                <div
                  key={partner.id}
                  className="flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-[#0D0E1B] hover:border-white/20 transition-colors"
                >
                  <PartnerCrest partner={partner} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">
                      <span style={{ color: partner.accentHex }}>
                        {isFr ? partner.categoryLabelFr : partner.categoryLabelEn}
                      </span>
                      <span className="text-slate-600 mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{isFr ? partner.teamsFr : partner.teamsEn}</span>
                    </p>
                    <h3 className="font-display text-xl font-bold uppercase text-white mt-1 leading-snug">
                      {partner.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isFr ? partner.subtitleFr : partner.subtitleEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Clean Summary Line */}
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              {isFr
                ? 'Aviron & Voile : Olympique Marocain · Stade Marocain · Club Nautique Plage de Rabat · CapLoisir'
                : 'Rowing & Sailing: Olympique Marocain · Stade Marocain · Club Nautique Plage de Rabat · CapLoisir'}
            </p>
            <p>
              {isFr
                ? 'Basketball : FUS (F & H) · MSR (H & F) · AS Salé (F & H)'
                : 'Basketball: FUS Women & Men · MSR Men & Women · AS Salé Women & Men'}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
