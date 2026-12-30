export type BiomechMetricKey =
  | 'peakPower'
  | 'explosiveVelocity'
  | 'rateOfForce'
  | 'propulsiveImpulse'
  | 'releaseVelocity'
  | 'powerEndurance';

export interface BiomechAxisReading {
  score: number;
  rawValue: string;
}

export interface BiomechAxisMeta {
  key: BiomechMetricKey;
  labelEn: string;
  labelFr: string;
  shortEn: string;
  shortFr: string;
  descriptionEn: string;
  descriptionFr: string;
  category: 'power' | 'velocity';
}

export const BIOMECH_AXIS_META: BiomechAxisMeta[] = [
  {
    key: 'peakPower',
    labelEn: 'Peak Power Output',
    labelFr: 'Puissance Maximale',
    shortEn: 'Peak Power',
    shortFr: 'Puiss. Max',
    descriptionEn: 'Maximal mechanical output measured during primary propulsion.',
    descriptionFr: 'Puissance mécanique maximale lors de la propulsion principale.',
    category: 'power',
  },
  {
    key: 'explosiveVelocity',
    labelEn: 'Peak Velocity',
    labelFr: 'Vitesse de Pointe',
    shortEn: 'Peak Vel.',
    shortFr: 'Vit. Pointe',
    descriptionEn: 'Top translational speed achieved in sprint, stroke, or boat drive.',
    descriptionFr: 'Vitesse linéaire maximale en sprint, coup ou navigation.',
    category: 'velocity',
  },
  {
    key: 'rateOfForce',
    labelEn: 'Rate of Force (RFD)',
    labelFr: 'Taux de Force (RFD)',
    shortEn: 'RFD',
    shortFr: 'RFD',
    descriptionEn: 'Explosive force rise gradient over the first 200 ms of contraction.',
    descriptionFr: 'Gradient de montée en force durant les 200 premières ms.',
    category: 'power',
  },
  {
    key: 'propulsiveImpulse',
    labelEn: 'Drive Impulse',
    labelFr: 'Impulsion Motrice',
    shortEn: 'Impulse',
    shortFr: 'Impulsion',
    descriptionEn: 'Net force-time integral transferred into acceleration or vertical lift.',
    descriptionFr: 'Intégrale force-temps transférée en accélération ou élévation.',
    category: 'power',
  },
  {
    key: 'releaseVelocity',
    labelEn: 'Release / Drive Vel.',
    labelFr: 'Vitesse de Libération',
    shortEn: 'Release Vel.',
    shortFr: 'Vit. Libér.',
    descriptionEn: 'Segmental terminal speed at ball release, catch-to-finish, or tack.',
    descriptionFr: 'Vitesse segmentaire finale au tir, à la pelle ou au virement.',
    category: 'velocity',
  },
  {
    key: 'powerEndurance',
    labelEn: 'Power Endurance',
    labelFr: 'Endurance Puissance',
    shortEn: 'Pwr Endur.',
    shortFr: 'End. Puiss.',
    descriptionEn: 'Percentage of peak power and velocity retained across repeated bouts.',
    descriptionFr: 'Pourcentage de puissance et vitesse maintenu sur efforts répétés.',
    category: 'velocity',
  },
];

export interface PartnerClubTelemetry {
  id: string;
  name: string;
  shortName: string;
  sport: 'rowing' | 'basketball' | 'sailing';
  sportLabelEn: string;
  sportLabelFr: string;
  categoryEn: string;
  categoryFr: string;
  logoSrc?: string;
  aiIndex: number;
  sessionsCount: number;
  // Raw discipline telemetry metrics
  primaryMetricLabelEn: string;
  primaryMetricLabelFr: string;
  primaryMetricValue: string;
  secondaryMetrics: {
    labelEn: string;
    labelFr: string;
    value: string;
  }[];
  // Normalized 0-100 profile for direct cross-club comparison
  radar: {
    power: number;
    speed: number;
    consistency: number;
    technique: number;
    efficiency: number;
  };
  // Detailed 6-axis biomechanical power & velocity readings
  biomechanics: Record<BiomechMetricKey, BiomechAxisReading>;
  weeklyIndex: {
    period: string;
    score: number;
  }[];
}

export const PARTNER_CLUB_TELEMETRY: PartnerClubTelemetry[] = [
  {
    id: 'frmaviron',
    name: 'FRMAVIRON',
    shortName: 'FRMAVIRON',
    sport: 'rowing',
    sportLabelEn: 'Rowing',
    sportLabelFr: 'Aviron',
    categoryEn: 'National Federation',
    categoryFr: 'Fédération Nationale',
    logoSrc: '/assets/aistudio/federation_maroc_aviron_554c005a.png',
    aiIndex: 95.8,
    sessionsCount: 412,
    primaryMetricLabelEn: '2000m Avg Split',
    primaryMetricLabelFr: 'Temps Moy. 2000 m',
    primaryMetricValue: '06:43.4',
    secondaryMetrics: [
      { labelEn: 'Peak Power', labelFr: 'Puissance Max', value: '362 W' },
      { labelEn: 'Stroke Rate', labelFr: 'Cadence', value: '34 spm' },
      { labelEn: 'Boat Speed', labelFr: 'Vitesse', value: '19.8 km/h' },
    ],
    radar: { power: 96, speed: 95, consistency: 94, technique: 96, efficiency: 96 },
    biomechanics: {
      peakPower: { score: 96, rawValue: '362 W avg · 612 W peak' },
      explosiveVelocity: { score: 92, rawValue: '5.50 m/s boat peak' },
      rateOfForce: { score: 94, rawValue: '4.85 kN/s catch RFD' },
      propulsiveImpulse: { score: 97, rawValue: '418 N·s / stroke' },
      releaseVelocity: { score: 91, rawValue: '2.48 m/s handle finish' },
      powerEndurance: { score: 96, rawValue: '95.4% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 89.2 },
      { period: 'W02', score: 90.6 },
      { period: 'W03', score: 91.8 },
      { period: 'W04', score: 93.4 },
      { period: 'W05', score: 94.7 },
      { period: 'W06', score: 95.8 },
    ],
  },
  {
    id: 'frm-voile',
    name: 'FRM Voile',
    shortName: 'FRM Voile',
    sport: 'sailing',
    sportLabelEn: 'Sailing',
    sportLabelFr: 'Voile',
    categoryEn: 'National Federation',
    categoryFr: 'Fédération Nationale',
    logoSrc: '/assets/aistudio/t_l_chargement_6b2816ea.png',
    aiIndex: 95.1,
    sessionsCount: 386,
    primaryMetricLabelEn: 'Fleet Avg Speed',
    primaryMetricLabelFr: 'Vitesse Moy. Flotte',
    primaryMetricValue: '13.4 kts',
    secondaryMetrics: [
      { labelEn: 'Sail Angle', labelFr: 'Angle Voile', value: '31.6°' },
      { labelEn: 'Hull Stability', labelFr: 'Stabilité', value: '91.2%' },
      { labelEn: 'Regatta Avg', labelFr: 'Pts Régate', value: '14 pts' },
    ],
    radar: { power: 90, speed: 96, consistency: 93, technique: 95, efficiency: 95 },
    biomechanics: {
      peakPower: { score: 88, rawValue: '318 W hike output' },
      explosiveVelocity: { score: 97, rawValue: '6.89 m/s (13.4 kts)' },
      rateOfForce: { score: 86, rawValue: '3.92 kN/s trim load' },
      propulsiveImpulse: { score: 91, rawValue: '376 N·s wave pump' },
      releaseVelocity: { score: 95, rawValue: '3.12 m/s sheet snap' },
      powerEndurance: { score: 95, rawValue: '94.8% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 88.4 },
      { period: 'W02', score: 89.8 },
      { period: 'W03', score: 91.2 },
      { period: 'W04', score: 92.6 },
      { period: 'W05', score: 94.0 },
      { period: 'W06', score: 95.1 },
    ],
  },
  {
    id: 'olympique-marocain',
    name: 'Olympique Marocain',
    shortName: 'OM Rabat',
    sport: 'rowing',
    sportLabelEn: 'Rowing & Sailing',
    sportLabelFr: 'Aviron & Voile',
    categoryEn: 'Partner Club · 1919',
    categoryFr: 'Club Partenaire · 1919',
    logoSrc: '/assets/aistudio/OM_maroccain_ce33230b.png',
    aiIndex: 93.4,
    sessionsCount: 284,
    primaryMetricLabelEn: '2000m Avg Split',
    primaryMetricLabelFr: 'Temps Moy. 2000 m',
    primaryMetricValue: '06:47.1',
    secondaryMetrics: [
      { labelEn: 'Avg Power', labelFr: 'Puissance Moy.', value: '342 W' },
      { labelEn: 'Stroke Rate', labelFr: 'Cadence', value: '33 spm' },
      { labelEn: 'Sail Speed', labelFr: 'Vitesse Voile', value: '12.9 kts' },
    ],
    radar: { power: 92, speed: 93, consistency: 92, technique: 93, efficiency: 93 },
    biomechanics: {
      peakPower: { score: 92, rawValue: '342 W avg · 584 W peak' },
      explosiveVelocity: { score: 90, rawValue: '5.36 m/s boat peak' },
      rateOfForce: { score: 91, rawValue: '4.62 kN/s catch RFD' },
      propulsiveImpulse: { score: 93, rawValue: '398 N·s / stroke' },
      releaseVelocity: { score: 89, rawValue: '2.41 m/s handle finish' },
      powerEndurance: { score: 93, rawValue: '93.1% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 86.8 },
      { period: 'W02', score: 88.1 },
      { period: 'W03', score: 89.5 },
      { period: 'W04', score: 90.9 },
      { period: 'W05', score: 92.2 },
      { period: 'W06', score: 93.4 },
    ],
  },
  {
    id: 'stade-marocain',
    name: 'Stade Marocain',
    shortName: 'Stade M.',
    sport: 'rowing',
    sportLabelEn: 'Rowing & Sailing',
    sportLabelFr: 'Aviron & Voile',
    categoryEn: 'Partner Club · 1919',
    categoryFr: 'Club Partenaire · 1919',
    logoSrc: '/assets/aistudio/stade_maroccain_6ef7d7b2.png',
    aiIndex: 91.9,
    sessionsCount: 256,
    primaryMetricLabelEn: '2000m Avg Split',
    primaryMetricLabelFr: 'Temps Moy. 2000 m',
    primaryMetricValue: '06:50.6',
    secondaryMetrics: [
      { labelEn: 'Avg Power', labelFr: 'Puissance Moy.', value: '331 W' },
      { labelEn: 'Stroke Rate', labelFr: 'Cadence', value: '32 spm' },
      { labelEn: 'Hull Stability', labelFr: 'Stabilité', value: '88.4%' },
    ],
    radar: { power: 89, speed: 90, consistency: 93, technique: 92, efficiency: 92 },
    biomechanics: {
      peakPower: { score: 89, rawValue: '331 W avg · 562 W peak' },
      explosiveVelocity: { score: 88, rawValue: '5.21 m/s boat peak' },
      rateOfForce: { score: 88, rawValue: '4.41 kN/s catch RFD' },
      propulsiveImpulse: { score: 90, rawValue: '384 N·s / stroke' },
      releaseVelocity: { score: 86, rawValue: '2.35 m/s handle finish' },
      powerEndurance: { score: 92, rawValue: '92.4% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 85.4 },
      { period: 'W02', score: 86.7 },
      { period: 'W03', score: 88.2 },
      { period: 'W04', score: 89.5 },
      { period: 'W05', score: 90.7 },
      { period: 'W06', score: 91.9 },
    ],
  },
  {
    id: 'cnpr',
    name: 'Club Nautique Plage de Rabat',
    shortName: 'C.N.P.R',
    sport: 'sailing',
    sportLabelEn: 'Rowing & Sailing',
    sportLabelFr: 'Aviron & Voile',
    categoryEn: 'Coastal Club · Rabat',
    categoryFr: 'Club Nautique · Rabat',
    logoSrc: '/assets/aistudio/cnpr_8bee5c0c.png',
    aiIndex: 92.5,
    sessionsCount: 248,
    primaryMetricLabelEn: 'Coastal Avg Speed',
    primaryMetricLabelFr: 'Vitesse Côtière',
    primaryMetricValue: '12.8 kts',
    secondaryMetrics: [
      { labelEn: 'Sail Angle', labelFr: 'Angle Voile', value: '32.4°' },
      { labelEn: 'Hull Stability', labelFr: 'Stabilité', value: '89.1%' },
      { labelEn: 'Row Power', labelFr: 'Puiss. Aviron', value: '326 W' },
    ],
    radar: { power: 87, speed: 92, consistency: 90, technique: 92, efficiency: 93 },
    biomechanics: {
      peakPower: { score: 86, rawValue: '326 W coastal avg' },
      explosiveVelocity: { score: 93, rawValue: '6.58 m/s (12.8 kts)' },
      rateOfForce: { score: 84, rawValue: '3.78 kN/s trim load' },
      propulsiveImpulse: { score: 88, rawValue: '362 N·s wave pump' },
      releaseVelocity: { score: 92, rawValue: '2.98 m/s sheet snap' },
      powerEndurance: { score: 91, rawValue: '91.7% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 86.0 },
      { period: 'W02', score: 87.3 },
      { period: 'W03', score: 88.8 },
      { period: 'W04', score: 90.1 },
      { period: 'W05', score: 91.4 },
      { period: 'W06', score: 92.5 },
    ],
  },
  {
    id: 'caploisir',
    name: 'CapLoisir',
    shortName: 'CapLoisir',
    sport: 'sailing',
    sportLabelEn: 'Rowing & Sailing',
    sportLabelFr: 'Aviron & Voile',
    categoryEn: 'Nautical Center',
    categoryFr: 'Base Nautique',
    aiIndex: 89.2,
    sessionsCount: 174,
    primaryMetricLabelEn: 'Fleet Avg Speed',
    primaryMetricLabelFr: 'Vitesse Moy. Flotte',
    primaryMetricValue: '12.0 kts',
    secondaryMetrics: [
      { labelEn: 'Sail Angle', labelFr: 'Angle Voile', value: '33.6°' },
      { labelEn: 'Hull Stability', labelFr: 'Stabilité', value: '85.8%' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '87.0%' },
    ],
    radar: { power: 83, speed: 87, consistency: 87, technique: 89, efficiency: 89 },
    biomechanics: {
      peakPower: { score: 81, rawValue: '294 W hike output' },
      explosiveVelocity: { score: 88, rawValue: '6.17 m/s (12.0 kts)' },
      rateOfForce: { score: 79, rawValue: '3.45 kN/s trim load' },
      propulsiveImpulse: { score: 82, rawValue: '338 N·s wave pump' },
      releaseVelocity: { score: 86, rawValue: '2.76 m/s sheet snap' },
      powerEndurance: { score: 86, rawValue: '88.3% retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 82.9 },
      { period: 'W02', score: 84.1 },
      { period: 'W03', score: 85.4 },
      { period: 'W04', score: 86.8 },
      { period: 'W05', score: 88.0 },
      { period: 'W06', score: 89.2 },
    ],
  },
  {
    id: 'fus-men',
    name: 'FUS Men',
    shortName: 'FUS Men',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Men's Squad · 1946",
    categoryFr: 'Équipe Masculine · 1946',
    logoSrc: '/assets/aistudio/fus_51f4d657.png',
    aiIndex: 94.6,
    sessionsCount: 344,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '74.4%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '48.7°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.62s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '92.6%' },
    ],
    radar: { power: 92, speed: 95, consistency: 93, technique: 95, efficiency: 95 },
    biomechanics: {
      peakPower: { score: 91, rawValue: '1,432 W · 15.8 W/kg' },
      explosiveVelocity: { score: 96, rawValue: '8.94 m/s court sprint' },
      rateOfForce: { score: 93, rawValue: '6.72 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 90, rawValue: '382 N·s CMJ impulse' },
      releaseVelocity: { score: 96, rawValue: '8.04 m/s ball release' },
      powerEndurance: { score: 94, rawValue: '93.8% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 88.0 },
      { period: 'W02', score: 89.3 },
      { period: 'W03', score: 90.7 },
      { period: 'W04', score: 92.1 },
      { period: 'W05', score: 93.4 },
      { period: 'W06', score: 94.6 },
    ],
  },
  {
    id: 'fus-women',
    name: 'FUS Women',
    shortName: 'FUS Women',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Women's Squad · 1946",
    categoryFr: 'Équipe Féminine · 1946',
    logoSrc: '/assets/aistudio/fus_51f4d657.png',
    aiIndex: 94.9,
    sessionsCount: 318,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '75.2%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '48.9°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.63s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '92.8%' },
    ],
    radar: { power: 87, speed: 94, consistency: 94, technique: 96, efficiency: 95 },
    biomechanics: {
      peakPower: { score: 84, rawValue: '1,118 W · 14.3 W/kg' },
      explosiveVelocity: { score: 93, rawValue: '8.18 m/s court sprint' },
      rateOfForce: { score: 88, rawValue: '5.74 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 86, rawValue: '318 N·s CMJ impulse' },
      releaseVelocity: { score: 95, rawValue: '7.62 m/s ball release' },
      powerEndurance: { score: 95, rawValue: '94.6% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 88.1 },
      { period: 'W02', score: 89.5 },
      { period: 'W03', score: 90.9 },
      { period: 'W04', score: 92.3 },
      { period: 'W05', score: 93.6 },
      { period: 'W06', score: 94.9 },
    ],
  },
  {
    id: 'msr-men',
    name: 'MSR Men',
    shortName: 'MSR Men',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Men's Squad · 1945",
    categoryFr: 'Équipe Masculine · 1945',
    logoSrc: '/assets/aistudio/msrlogo_eab5ca96.png',
    aiIndex: 92.7,
    sessionsCount: 274,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '71.8%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '47.8°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.66s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '89.6%' },
    ],
    radar: { power: 93, speed: 90, consistency: 90, technique: 91, efficiency: 93 },
    biomechanics: {
      peakPower: { score: 93, rawValue: '1,465 W · 15.6 W/kg' },
      explosiveVelocity: { score: 89, rawValue: '8.52 m/s court sprint' },
      rateOfForce: { score: 91, rawValue: '6.48 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 94, rawValue: '402 N·s CMJ impulse' },
      releaseVelocity: { score: 88, rawValue: '7.68 m/s ball release' },
      powerEndurance: { score: 89, rawValue: '90.4% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 86.2 },
      { period: 'W02', score: 87.5 },
      { period: 'W03', score: 88.8 },
      { period: 'W04', score: 90.2 },
      { period: 'W05', score: 91.5 },
      { period: 'W06', score: 92.7 },
    ],
  },
  {
    id: 'msr-women',
    name: 'MSR Women',
    shortName: 'MSR Women',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Women's Squad · 1945",
    categoryFr: 'Équipe Féminine · 1945',
    logoSrc: '/assets/aistudio/msrlogo_eab5ca96.png',
    aiIndex: 91.6,
    sessionsCount: 242,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '70.4%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '48.4°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.65s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '90.2%' },
    ],
    radar: { power: 84, speed: 91, consistency: 91, technique: 92, efficiency: 92 },
    biomechanics: {
      peakPower: { score: 81, rawValue: '1,064 W · 13.7 W/kg' },
      explosiveVelocity: { score: 90, rawValue: '7.95 m/s court sprint' },
      rateOfForce: { score: 84, rawValue: '5.36 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 83, rawValue: '304 N·s CMJ impulse' },
      releaseVelocity: { score: 91, rawValue: '7.38 m/s ball release' },
      powerEndurance: { score: 90, rawValue: '91.2% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 84.9 },
      { period: 'W02', score: 86.3 },
      { period: 'W03', score: 87.6 },
      { period: 'W04', score: 89.0 },
      { period: 'W05', score: 90.3 },
      { period: 'W06', score: 91.6 },
    ],
  },
  {
    id: 'as-sale-men',
    name: 'AS Salé Men',
    shortName: 'AS Salé H',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Men's Squad · 1928",
    categoryFr: 'Équipe Masculine · 1928',
    logoSrc: '/assets/aistudio/t_l_chargement__1__295bc8c2.jpeg',
    aiIndex: 94.2,
    sessionsCount: 332,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '73.9%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '48.5°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.64s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '91.4%' },
    ],
    radar: { power: 94, speed: 93, consistency: 92, technique: 94, efficiency: 94 },
    biomechanics: {
      peakPower: { score: 95, rawValue: '1,498 W · 16.3 W/kg' },
      explosiveVelocity: { score: 92, rawValue: '8.76 m/s court sprint' },
      rateOfForce: { score: 96, rawValue: '7.04 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 96, rawValue: '412 N·s CMJ impulse' },
      releaseVelocity: { score: 92, rawValue: '7.86 m/s ball release' },
      powerEndurance: { score: 91, rawValue: '91.9% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 87.6 },
      { period: 'W02', score: 89.0 },
      { period: 'W03', score: 90.4 },
      { period: 'W04', score: 91.7 },
      { period: 'W05', score: 93.0 },
      { period: 'W06', score: 94.2 },
    ],
  },
  {
    id: 'as-sale-women',
    name: 'AS Salé Women',
    shortName: 'AS Salé F',
    sport: 'basketball',
    sportLabelEn: 'Basketball',
    sportLabelFr: 'Basketball',
    categoryEn: "Women's Squad · 1928",
    categoryFr: 'Équipe Féminine · 1928',
    logoSrc: '/assets/aistudio/t_l_chargement__1__295bc8c2.jpeg',
    aiIndex: 93.1,
    sessionsCount: 268,
    primaryMetricLabelEn: 'Shot Accuracy',
    primaryMetricLabelFr: 'Précision Tir',
    primaryMetricValue: '72.6%',
    secondaryMetrics: [
      { labelEn: 'Release Angle', labelFr: 'Angle Tir', value: '48.8°' },
      { labelEn: 'Release Speed', labelFr: 'Temps Tir', value: '0.64s' },
      { labelEn: 'Consistency', labelFr: 'Régularité', value: '91.9%' },
    ],
    radar: { power: 86, speed: 93, consistency: 92, technique: 94, efficiency: 93 },
    biomechanics: {
      peakPower: { score: 83, rawValue: '1,092 W · 14.0 W/kg' },
      explosiveVelocity: { score: 92, rawValue: '8.12 m/s court sprint' },
      rateOfForce: { score: 86, rawValue: '5.58 kN/s takeoff RFD' },
      propulsiveImpulse: { score: 85, rawValue: '312 N·s CMJ impulse' },
      releaseVelocity: { score: 93, rawValue: '7.49 m/s ball release' },
      powerEndurance: { score: 92, rawValue: '92.7% 4Q retention' },
    },
    weeklyIndex: [
      { period: 'W01', score: 86.5 },
      { period: 'W02', score: 87.9 },
      { period: 'W03', score: 89.2 },
      { period: 'W04', score: 90.5 },
      { period: 'W05', score: 91.8 },
      { period: 'W06', score: 93.1 },
    ],
  },
];

export const CLUB_COMPARE_PRESETS: {
  id: string;
  label: string;
  leftId: string;
  rightId: string;
}[] = [
  { id: 'sale-fus-men', label: 'AS Salé Men vs FUS Men', leftId: 'as-sale-men', rightId: 'fus-men' },
  { id: 'frm-fus', label: 'FRMAVIRON vs FUS Women', leftId: 'frmaviron', rightId: 'fus-women' },
  { id: 'bball-men', label: 'AS Salé Men vs MSR Men', leftId: 'as-sale-men', rightId: 'msr-men' },
  { id: 'bball-women', label: 'FUS Women vs AS Salé Women', leftId: 'fus-women', rightId: 'as-sale-women' },
  { id: 'row-rivals', label: 'FRMAVIRON vs Olympique Marocain', leftId: 'frmaviron', rightId: 'olympique-marocain' },
  { id: 'sail-rivals', label: 'FRM Voile vs C.N.P.R', leftId: 'frm-voile', rightId: 'cnpr' },
];
