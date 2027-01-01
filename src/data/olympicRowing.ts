export interface OlympicRoundSplit {
  roundKey: 'heat' | 'repechage' | 'semifinal' | 'final';
  labelEn: string;
  labelFr: string;
  majdoulineDisplay: string;
  majdoulineSec: number;
  majdoulineRoundEn: string;
  majdoulineRoundFr: string;
  sarahDisplay: string;
  sarahSec: number;
  sarahRoundEn: string;
  sarahRoundFr: string;
}

export interface OlympicRowerProfile {
  id: 'majdouline' | 'sarah';
  name: string;
  games: string;
  event: string;
  club: string;
  overallRankEn: string;
  overallRankFr: string;
  bestTime: string;
  bestTimeSec: number;
  bestPace500m: string;
  milestoneEn: string;
  milestoneFr: string;
  posterSrc: string;
  accentHex: string;
}

export const OLYMPIC_ROWERS: OlympicRowerProfile[] = [
  {
    id: 'majdouline',
    name: 'Majdouline El Allaoui',
    games: 'Paris 2024',
    event: 'Skiff (W1x) · 2000 m',
    club: 'FRM Aviron · Club Stade Marocain',
    overallRankEn: '31st Overall',
    overallRankFr: '31e au général',
    bestTime: '8:20.81',
    bestTimeSec: 500.81,
    bestPace500m: '2:05.20',
    milestoneEn: 'Personal Olympic Best in Final F',
    milestoneFr: 'Meilleur chrono olympique personnel (Finale F)',
    posterSrc: '/images/opt/paris-2024-rowing.webp',
    accentHex: '#24D9FF',
  },
  {
    id: 'sarah',
    name: 'Sarah Fraincart',
    games: 'Tokyo 2020',
    event: 'Skiff (W1x) · 2000 m',
    club: 'FRM Aviron · Team Maroc',
    overallRankEn: '29th Overall',
    overallRankFr: '29e au général',
    bestTime: '8:25.38',
    bestTimeSec: 505.38,
    bestPace500m: '2:06.35',
    milestoneEn: 'Morocco’s first Women’s Olympic Single Scull qualification',
    milestoneFr: 'Première qualification du Maroc en skiff féminin olympique',
    posterSrc: '/images/opt/tokyo-2020-rowing.webp',
    accentHex: '#8D3CFF',
  },
];

export const OLYMPIC_SPLITS: OlympicRoundSplit[] = [
  {
    roundKey: 'heat',
    labelEn: 'Heat',
    labelFr: 'Série',
    majdoulineDisplay: '8:30.47',
    majdoulineSec: 510.47,
    majdoulineRoundEn: 'Heat',
    majdoulineRoundFr: 'Série',
    sarahDisplay: '8:32.78',
    sarahSec: 512.78,
    sarahRoundEn: 'Heat',
    sarahRoundFr: 'Série',
  },
  {
    roundKey: 'repechage',
    labelEn: 'Repechage',
    labelFr: 'Repêchage',
    majdoulineDisplay: '8:42.07',
    majdoulineSec: 522.07,
    majdoulineRoundEn: 'Repechage',
    majdoulineRoundFr: 'Repêchage',
    sarahDisplay: '8:42.78',
    sarahSec: 522.78,
    sarahRoundEn: 'Repechage',
    sarahRoundFr: 'Repêchage',
  },
  {
    roundKey: 'semifinal',
    labelEn: 'Semifinal E/F',
    labelFr: 'Demi-finale E/F',
    majdoulineDisplay: '8:49.70',
    majdoulineSec: 529.7,
    majdoulineRoundEn: 'Semifinal E/F',
    majdoulineRoundFr: 'Demi-finale E/F',
    sarahDisplay: '8:43.90',
    sarahSec: 523.9,
    sarahRoundEn: 'Semifinal E/F',
    sarahRoundFr: 'Demi-finale E/F',
  },
  {
    roundKey: 'final',
    labelEn: 'Final (Best)',
    labelFr: 'Finale (Meilleur)',
    majdoulineDisplay: '8:20.81',
    majdoulineSec: 500.81,
    majdoulineRoundEn: 'Final F',
    majdoulineRoundFr: 'Finale F',
    sarahDisplay: '8:25.38',
    sarahSec: 505.38,
    sarahRoundEn: 'Final E',
    sarahRoundFr: 'Finale E',
  },
];

export function formatSecondsToClock(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const rem = totalSec - mins * 60;
  return `${mins}:${rem.toFixed(2).padStart(5, '0')}`;
}
