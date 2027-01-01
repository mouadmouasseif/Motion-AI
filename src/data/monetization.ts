export type BillingCurrency = 'MAD' | 'EUR' | 'USD';
export type BillingCycle = 'monthly' | 'annual';

export const CURRENCY_META: Record<
  BillingCurrency,
  { symbol: string; suffix: boolean; rateFromMad: number }
> = {
  MAD: { symbol: 'MAD', suffix: true, rateFromMad: 1 },
  EUR: { symbol: '€', suffix: false, rateFromMad: 0.093 },
  USD: { symbol: '$', suffix: false, rateFromMad: 0.1 },
};

export function formatPrice(amountMad: number, currency: BillingCurrency): string {
  if (amountMad === 0) {
    return currency === 'MAD' ? '0 MAD' : `${CURRENCY_META[currency].symbol}0`;
  }
  const meta = CURRENCY_META[currency];
  const converted = Math.round(amountMad * meta.rateFromMad);
  const formatted = converted.toLocaleString('en-US');
  return meta.suffix ? `${formatted} ${meta.symbol}` : `${meta.symbol}${formatted}`;
}

export interface SaaSPlan {
  id: string;
  tierEn: string;
  tierFr: string;
  audienceEn: string;
  audienceFr: string;
  monthlyMad: number;
  accentHex: string;
  highlighted?: boolean;
  ctaEn: string;
  ctaFr: string;
  featuresEn: string[];
  featuresFr: string[];
}

export const SAAS_PLANS: SaaSPlan[] = [
  {
    id: 'starter-free',
    tierEn: 'Starter',
    tierFr: 'Gratuit',
    audienceEn: 'Individual athletes & discovery',
    audienceFr: 'Athlètes & découverte',
    monthlyMad: 0,
    accentHex: '#94A3B8',
    ctaEn: 'Start Free',
    ctaFr: 'Commencer',
    featuresEn: [
      'BasketMotion AI mobile, online & offline entry',
      'Basic session log & stroke/shot counter',
      'Public Olympic rowing & FRMBB league benchmarks',
      'Community feature updates',
    ],
    featuresFr: [
      'BasketMotion AI mobile, en ligne et hors ligne',
      'Journal de séance et compteurs de base',
      'Accès aux benchmarks aviron & FRMBB publics',
      'Mises à jour de l’écosystème',
    ],
  },
  {
    id: 'athlete-pro',
    tierEn: 'Athlete Pro',
    tierFr: 'Athlète Pro',
    audienceEn: 'Competitive rowers, players & sailors',
    audienceFr: 'Rameurs, joueurs et régatiers',
    monthlyMad: 79,
    accentHex: '#24D9FF',
    ctaEn: 'Request Athlete Pro',
    ctaFr: 'Demander Athlète Pro',
    featuresEn: [
      'Unlimited AI video & posture breakdowns',
      'Full season progression & personal records',
      'Shot heatmaps, split pacing & wind angles',
      'Exportable PDF personal progress sheets',
    ],
    featuresFr: [
      'Analyses vidéo & posture IA illimitées',
      'Historique complet de saison & records',
      'Heatmaps de tirs, allures /500 m & angles vent',
      'Fiches PDF de progression exportables',
    ],
  },
  {
    id: 'coach-pro',
    tierEn: 'Coach Pro',
    tierFr: 'Coach Pro',
    audienceEn: 'Independent coaches & trainers',
    audienceFr: 'Entraîneurs & préparateurs',
    monthlyMad: 290,
    accentHex: '#A96BFF',
    ctaEn: 'Request Coach Pro',
    ctaFr: 'Demander Coach Pro',
    featuresEn: [
      'Up to 25 athlete profiles & side-by-side radar',
      'Multi-session CSV & printable PDF reports',
      'Custom coaching feedback annotations',
      'Priority support via email',
    ],
    featuresFr: [
      'Jusqu’à 25 profils athlètes & radar comparatif',
      'Exports CSV multi-séances & rapports PDF',
      'Annotations et retours techniques personnalisés',
      'Support prioritaire par email',
    ],
  },
  {
    id: 'club-license',
    tierEn: 'Club & Academy',
    tierFr: 'Club & Académie',
    audienceEn: 'Men & women squads, academies & schools',
    audienceFr: 'Clubs H/F, académies & écoles',
    monthlyMad: 2900,
    accentHex: '#FF6B1A',
    highlighted: true,
    ctaEn: 'Book Club Demo',
    ctaFr: 'Demander une démo Club',
    featuresEn: [
      'Unlimited squads & staff seats (men & women)',
      'Club-branded PDF match & training reports',
      'Offline match-day & regatta workflows',
      'Annual invoice (bank transfer / CMI / card)',
    ],
    featuresFr: [
      'Équipes & encadrants illimités (H/F)',
      'Rapports PDF aux couleurs du club',
      'Flux match-day & régate 100 % hors ligne',
      'Facturation annuelle (virement / CMI / carte)',
    ],
  },
];

export interface EventProductOption {
  id: string;
  labelEn: string;
  labelFr: string;
  baseMad: number;
  accentHex: string;
}

export const EVENT_PRODUCTS: EventProductOption[] = [
  {
    id: 'rowmotion-race',
    labelEn: 'RowMotion RACE (Regatta)',
    labelFr: 'RowMotion RACE (Régate)',
    baseMad: 3500,
    accentHex: '#24D9FF',
  },
  {
    id: 'sailmotion-race',
    labelEn: 'SailMotion RACE (ILCA / Fleet)',
    labelFr: 'SailMotion RACE (ILCA / Flotte)',
    baseMad: 3800,
    accentHex: '#8D3CFF',
  },
  {
    id: 'basket-tournament',
    labelEn: 'BasketMotion Live Tournament',
    labelFr: 'Tournoi BasketMotion Live',
    baseMad: 2800,
    accentHex: '#FF6B1A',
  },
];

export interface EventScaleOption {
  id: string;
  labelEn: string;
  labelFr: string;
  multiplier: number;
  noteEn: string;
  noteFr: string;
}

export const EVENT_SCALES: EventScaleOption[] = [
  {
    id: 'regional',
    labelEn: 'Regional (1 day)',
    labelFr: 'Régional (1 jour)',
    multiplier: 1,
    noteEn: 'Up to 60 athletes / 12 heats',
    noteFr: 'Jusqu’à 60 athlètes / 12 courses',
  },
  {
    id: 'national',
    labelEn: 'National (2–3 days)',
    labelFr: 'National (2–3 jours)',
    multiplier: 1.8,
    noteEn: 'Up to 200 athletes / live public link',
    noteFr: 'Jusqu’à 200 athlètes / lien live public',
  },
  {
    id: 'international',
    labelEn: 'Championship (4+ days)',
    labelFr: 'Championnat (4+ jours)',
    multiplier: 2.8,
    noteEn: 'Multi-category + custom branding',
    noteFr: 'Multi-catégories + branding dédié',
  },
];

export interface EventAddon {
  id: string;
  labelEn: string;
  labelFr: string;
  priceMad: number;
}

export const EVENT_ADDONS: EventAddon[] = [
  {
    id: 'sponsor-banner',
    labelEn: 'Sponsor logo strip on live-results screen',
    labelFr: 'Bandeau sponsors sur l’écran des résultats live',
    priceMad: 1200,
  },
  {
    id: 'onsite-op',
    labelEn: 'On-site technical operator (per event)',
    labelFr: 'Opérateur technique sur site (par événement)',
    priceMad: 2500,
  },
  {
    id: 'official-archive',
    labelEn: 'Official PDF results book & CSV archive',
    labelFr: 'Livre de résultats PDF officiel & archive CSV',
    priceMad: 900,
  },
];

export interface AuditServiceItem {
  id: string;
  titleEn: string;
  titleFr: string;
  rateMad: number;
  unitEn: string;
  unitFr: string;
  summaryEn: string;
  summaryFr: string;
  deliverablesEn: string[];
  deliverablesFr: string[];
  accentHex: string;
}

export const AUDIT_SERVICES: AuditServiceItem[] = [
  {
    id: 'athlete-audit',
    titleEn: 'Individual Video & Biomechanics Audit',
    titleFr: 'Audit Vidéo & Biomécanique Individuel',
    rateMad: 600,
    unitEn: 'per session',
    unitFr: 'par séance',
    summaryEn:
      'Annotated technical review of rowing stroke, basketball jump shot, or ILCA hiking/trim footage.',
    summaryFr:
      'Analyse technique annotée d’une vidéo d’aviron, de tir au basketball ou de posture ILCA.',
    deliverablesEn: [
      'Key-frame posture & joint angle breakdown',
      'Top 3 corrective drills tailored to the athlete',
      'Shareable PDF report within 48 hours',
    ],
    deliverablesFr: [
      'Angles articulaires & images clés annotées',
      '3 axes correctifs prioritaires sur mesure',
      'Rapport PDF livré sous 48 heures',
    ],
    accentHex: '#24D9FF',
  },
  {
    id: 'club-scouting',
    titleEn: 'Club Performance & Scouting Brief',
    titleFr: 'Rapport Performance & Scouting Club',
    rateMad: 2400,
    unitEn: 'per report',
    unitFr: 'par rapport',
    summaryEn:
      'Structured pre-competition brief combining verified match results, opponent tendencies, and KPI charts.',
    summaryFr:
      'Dossier pré-compétition structuré : résultats vérifiés, tendances adverses et graphiques KPI.',
    deliverablesEn: [
      'Cleaned dataset (CSV) + source verification',
      'Comparative radar & split/scoring trends',
      '30-minute coach debrief call',
    ],
    deliverablesFr: [
      'Jeu de données vérifié (CSV) et sourcé',
      'Radar comparatif & courbes de performance',
      'Débriefing vidéo de 30 minutes avec le staff',
    ],
    accentHex: '#FF6B1A',
  },
  {
    id: 'coach-workshop',
    titleEn: 'Coach Digital Workshop (On-Site / Remote)',
    titleFr: 'Atelier Formation Coachs (Site / Distanciel)',
    rateMad: 4200,
    unitEn: 'half-day',
    unitFr: 'demi-journée',
    summaryEn:
      'Hands-on training for coaching staffs on mobile video capture, offline tracking, and data-driven sessions.',
    summaryFr:
      'Formation pratique pour staffs : captation vidéo mobile, suivi hors ligne et exploitation des données.',
    deliverablesEn: [
      'Up to 15 coaches & analysts',
      'Workflow setup on BasketMotion / RowMotion / SailMotion',
      'PDF quick-reference field playbook',
    ],
    deliverablesFr: [
      'Jusqu’à 15 entraîneurs et analystes',
      'Déploiement pratique des 5 outils MOTION AI',
      'Guide terrain PDF prêt à l’emploi',
    ],
    accentHex: '#A96BFF',
  },
];

export interface SponsorSlotItem {
  id: string;
  slotEn: string;
  slotFr: string;
  placementEn: string;
  placementFr: string;
  rateMad: number;
  periodEn: string;
  periodFr: string;
  visibilityEn: string;
  visibilityFr: string;
  accentHex: string;
}

export const SPONSOR_SLOTS: SponsorSlotItem[] = [
  {
    id: 'live-results-banner',
    slotEn: 'Live Results Screen Partner',
    slotFr: 'Partenaire Écran Résultats Live',
    placementEn: 'Public leaderboard in RowMotion RACE & SailMotion RACE',
    placementFr: 'Classement public RowMotion RACE & SailMotion RACE',
    rateMad: 2500,
    periodEn: 'per competition',
    periodFr: 'par compétition',
    visibilityEn: 'Coaches, athletes & spectators refreshing live standings',
    visibilityFr: 'Coachs, athlètes et spectateurs suivant le direct',
    accentHex: '#24D9FF',
  },
  {
    id: 'benchmark-db-slot',
    slotEn: 'Database & Benchmark Sponsor',
    slotFr: 'Sponsor Base de Données & Benchmarks',
    placementEn: 'Featured banner above Olympic Rowing & Moroccan Basketball datasets',
    placementFr: 'Bandeau dédié sur les benchmarks Aviron & Basketball Maroc',
    rateMad: 3500,
    periodEn: 'per quarter',
    periodFr: 'par trimestre',
    visibilityEn: 'High-intent federation, club & analyst audience',
    visibilityFr: 'Audience qualifiée clubs, fédérations et analystes',
    accentHex: '#FF6B1A',
  },
  {
    id: 'ecosystem-partner-strip',
    slotEn: 'Official Ecosystem Partner Slot',
    slotFr: 'Partenaire Officiel Écosystème',
    placementEn: 'Logo & link inside the MOTION AI hub partners showcase',
    placementFr: 'Logo & lien dans la vitrine partenaires MOTION AI',
    rateMad: 5000,
    periodEn: 'per quarter',
    periodFr: 'par trimestre',
    visibilityEn: 'Site-wide brand association across 3 Olympic sports',
    visibilityFr: 'Visibilité transversale sur 3 sports olympiques',
    accentHex: '#A96BFF',
  },
];

export interface GearPartnerItem {
  id: string;
  categoryEn: string;
  categoryFr: string;
  titleEn: string;
  titleFr: string;
  whyEn: string;
  whyFr: string;
  sportTag: string;
  accentHex: string;
}

export const GEAR_PARTNER_CATEGORIES: GearPartnerItem[] = [
  {
    id: 'capture-kit',
    categoryEn: 'Video Capture',
    categoryFr: 'Captation Vidéo',
    titleEn: 'Tripod, Gimbal & Wide-Angle Lens Kit',
    titleFr: 'Trépied, Stabilisateur & Grand-Angle',
    whyEn: 'Clean stationary framing dramatically improves pose detection accuracy in all 3 AI apps.',
    whyFr: 'Un cadrage stable améliore nettement la précision de détection de posture IA.',
    sportTag: 'All Sports',
    accentHex: '#24D9FF',
  },
  {
    id: 'waterproof-mount',
    categoryEn: 'Water Sports',
    categoryFr: 'Sports Nautiques',
    titleEn: 'Waterproof Phone Case & Boat Mount',
    titleFr: 'Coque Étanche & Support Embarqué',
    whyEn: 'Recommended for safe deck mounting during SailMotion AI and RowMotion RACE sessions.',
    whyFr: 'Indispensable pour fixer le smartphone en sécurité sur dériveur ILCA ou skiff.',
    sportTag: 'Rowing & Sailing',
    accentHex: '#8D3CFF',
  },
  {
    id: 'court-accessories',
    categoryEn: 'Basketball',
    categoryFr: 'Basketball',
    titleEn: 'Indoor Shot-Tracking Stand & Grip Balls',
    titleFr: 'Support Terrain & Ballons Compétition',
    whyEn: 'Built for offline sideline recording with BasketMotion AI mobile during practices and games.',
    whyFr: 'Adapté à l’enregistrement hors ligne au bord du terrain avec BasketMotion AI.',
    sportTag: 'Basketball',
    accentHex: '#FF6B1A',
  },
  {
    id: 'timing-hardware',
    categoryEn: 'Race Operations',
    categoryFr: 'Chronométrage',
    titleEn: 'Power Banks & High-Brightness Field Tablets',
    titleFr: 'Batteries Externes & Tablettes Haute Luminosité',
    whyEn: 'Keeps finish-line timers running all day during multi-heat regattas and outdoor finals.',
    whyFr: 'Assure une autonomie complète sur toute la journée de régate ou de tournoi.',
    sportTag: 'Race Tech',
    accentHex: '#24D9FF',
  },
];
