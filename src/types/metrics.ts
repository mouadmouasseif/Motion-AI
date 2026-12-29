export type DisciplineFilter = 'all' | 'rowing' | 'basketball' | 'sailing';
export type LeaderboardView = 'athletes' | 'teams';
export type SortField = 'rank' | 'athlete' | 'sport' | 'team' | 'aiScore' | 'deltaValue';
export type SortDirection = 'asc' | 'desc';

export interface RadarProfile {
  power: number;
  speed: number;
  consistency: number;
  technique: number;
  efficiency: number;
}

export interface RowingLeader {
  rank: number;
  id: string;
  athlete: string;
  club: string;
  team: string;
  division: string;
  splitTime: string;
  cadenceSpm: number;
  powerW: number;
  speedKmh: number;
  aiScore: number;
  delta: string;
  deltaValue: number;
  radar: RadarProfile;
  isLocal?: boolean;
}

export interface BasketballLeader {
  rank: number;
  id: string;
  athlete: string;
  club: string;
  team: string;
  position: string;
  shotAccuracyPct: number;
  releaseAngleDeg: number;
  releaseSpeedS: number;
  consistencyPct: number;
  attempts: number;
  aiScore: number;
  delta: string;
  deltaValue: number;
  radar: RadarProfile;
  isLocal?: boolean;
}

export interface SailingLeader {
  rank: number;
  id: string;
  athlete: string;
  club: string;
  team: string;
  sailNumber: string;
  regattaPoints: number;
  avgSpeedKts: number;
  sailAngleDeg: number;
  stabilityPct: number;
  aiScore: number;
  delta: string;
  deltaValue: number;
  radar: RadarProfile;
  isLocal?: boolean;
}

export interface RowingTrendPoint {
  period: string;
  topPowerW: number;
  avgPowerW: number;
  cadenceSpm: number;
  speedKmh: number;
}

export interface BasketballTrendPoint {
  period: string;
  topAccuracyPct: number;
  avgAccuracyPct: number;
  releaseAngleDeg: number;
  consistencyPct: number;
}

export interface SailingTrendPoint {
  period: string;
  topSpeedKts: number;
  avgSpeedKts: number;
  stabilityPct: number;
  sailAngleDeg: number;
}

export interface CombinedTrendPoint {
  period: string;
  rowingScore: number;
  basketballScore: number;
  sailingScore: number;
  telemetryConsistency: number;
}

export interface GlobalMetricsPayload {
  updatedAt: string;
  seasonTag: string;
  summary: {
    trackedSessions: number;
    activeRowers: number;
    activeBasketballPlayers: number;
    activeSailors: number;
    avgRowingPowerW: number;
    avgShotAccuracyPct: number;
    avgSailingSpeedKts: number;
    avgStabilityPct: number;
  };
  combinedTrends: CombinedTrendPoint[];
  rowing: {
    trends: RowingTrendPoint[];
    leaderboard: RowingLeader[];
  };
  basketball: {
    trends: BasketballTrendPoint[];
    leaderboard: BasketballLeader[];
  };
  sailing: {
    trends: SailingTrendPoint[];
    leaderboard: SailingLeader[];
  };
}

export interface UnifiedAthleteRow {
  id: string;
  sport: 'rowing' | 'basketball' | 'sailing';
  sportLabel: string;
  rank: number;
  athlete: string;
  club: string;
  team: string;
  badge: string;
  primaryStat: string;
  telemetryLine: string;
  aiScore: number;
  delta: string;
  deltaValue: number;
  radar: RadarProfile;
  isLocal?: boolean;
}

export interface TeamStanding {
  rank: number;
  team: string;
  memberCount: number;
  rowingAvg: number | null;
  basketballAvg: number | null;
  sailingAvg: number | null;
  combinedScore: number;
  topAthlete: string;
  topSport: 'rowing' | 'basketball' | 'sailing';
  hasLocal: boolean;
}

export const SPORT_ACCENTS: Record<'rowing' | 'basketball' | 'sailing', string> = {
  rowing: '#24D9FF',
  basketball: '#FF6B1A',
  sailing: '#A96BFF',
};
