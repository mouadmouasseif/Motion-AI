export type BasketballSeasonKey = 'DEXH 2026-27' | 'DEXD 2025-26' | 'DEXH 2024-25';

export interface MoroccanClub {
  code: string;
  name: string;
  category: 'Men' | 'Women' | 'Both';
  categoryLabelFr: string;
  categoryLabelEn: string;
  city: string;
  source: string;
}

export interface MoroccanPlayer {
  name: string;
  club: string;
  position: string;
  nationality: string;
  heightCm: number | null;
  birthDate: string;
  gender: 'Men' | 'Women';
  sourceNote: string;
}

export interface MoroccanMatchResult {
  date: string;
  competition: 'DEXH' | 'DEXD';
  season: BasketballSeasonKey;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  venue: string;
  sourceNote: string;
  flagged?: boolean;
}

export interface BalGameLogEntry {
  date: string;
  opponent: string;
  phase: 'Playoffs' | 'Regular season';
  min: number;
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  to: number;
}

export interface BasketballVerificationSource {
  source: string;
  url: string;
  contentFr: string;
  contentEn: string;
}

export const MOROCCAN_BASKETBALL_META = {
  versionDate: '2026-12-30',
  balRosterCheckedDate: '2026-12-29',
  pdfPath: '/assets/aistudio/base_donnees_basketball_maroc_initiale_abe3bc49.pdf',
  featuredPlayer: {
    name: 'Soufiane Benmhine',
    club: 'FUS Rabat',
    competition: 'BAL 2026',
    position: 'SG',
    heightCm: 192,
  },
};

// 21 unique clubs transcribed from PDF Page 2 (duplicate AUIB row consolidated)
export const MOROCCAN_CLUBS: MoroccanClub[] = [
  {
    code: 'FUS',
    name: 'Fath Union Sport Rabat',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes (selon saison)',
    categoryLabelEn: 'Men & Women (by season)',
    city: 'Rabat',
    source: 'FRMBB / AfroBasket / BAL',
  },
  {
    code: 'ASS',
    name: 'Association Sportive de Salé',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Salé',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'AS FAR',
    name: 'Association Sportive des Forces Armées Royales',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes',
    categoryLabelEn: 'Men & Women',
    city: 'Rabat / Salé',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'IRT',
    name: 'Ittihad Riadi de Tanger',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes',
    categoryLabelEn: 'Men & Women',
    city: 'Tanger',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'MAS',
    name: 'Maghreb Association Sportive',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Fès',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'WAC',
    name: 'Wydad Athletic Club',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Casablanca',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'KACM',
    name: 'Kawkab Athletic Club de Marrakech',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes',
    categoryLabelEn: 'Men & Women',
    city: 'Marrakech',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'MTB',
    name: 'Majd Tanger Basketball',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes',
    categoryLabelEn: 'Men & Women',
    city: 'Tanger',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'CODM',
    name: 'Club Omnisports de Meknès',
    category: 'Both',
    categoryLabelFr: 'Hommes et femmes',
    categoryLabelEn: 'Men & Women',
    city: 'Meknès',
    source: 'FRMBB',
  },
  {
    code: 'CPAM',
    name: "Club de la Province d'Azilal/Midelt",
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Midelt',
    source: 'FRMBB',
  },
  {
    code: 'ASE',
    name: 'Amal Essaouira',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Essaouira',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'ASLL',
    name: 'Club Sportif Lixus Larache',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Larache',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'ASC',
    name: 'Association Sportive Casablanca',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: 'Casablanca',
    source: 'FRMBB',
  },
  {
    code: 'ASCEBB',
    name: 'AS Chabab (sigle calendrier FRMBB)',
    category: 'Men',
    categoryLabelFr: 'Hommes',
    categoryLabelEn: 'Men',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'MAT',
    name: 'Moghreb Atlético de Tétouan',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: 'Tétouan',
    source: 'FRMBB / AfroBasket',
  },
  {
    code: 'IRAN',
    name: 'IRAN (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'AUIB',
    name: 'AUIB (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'CSYG',
    name: 'CSYG (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'ASG',
    name: 'ASG (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'RCOZ',
    name: 'RCOZ (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
  {
    code: 'RCA',
    name: 'RCA (DEX-D)',
    category: 'Women',
    categoryLabelFr: 'Femmes',
    categoryLabelEn: 'Women',
    city: '—',
    source: 'FRMBB',
  },
];

// 23 players transcribed from PDF Page 3
export const MOROCCAN_PLAYERS: MoroccanPlayer[] = [
  {
    name: 'Soufiane Benmhine',
    club: 'FUS Rabat',
    position: 'SG',
    nationality: 'Marocaine',
    heightCm: 192,
    birthDate: '04/08/1992',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster/game log',
  },
  {
    name: 'Ayoub Nouhi',
    club: 'FUS Rabat',
    position: 'SF',
    nationality: 'Marocaine',
    heightCm: 199,
    birthDate: '01/07/1999',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster; FIBA national-team profile',
  },
  {
    name: 'Abdelkarim El Haoua',
    club: 'FUS Rabat',
    position: 'PG',
    nationality: 'Marocaine',
    heightCm: 180,
    birthDate: '28/08/1997',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster',
  },
  {
    name: 'Badr Eddine Azouga',
    club: 'FUS Rabat',
    position: 'C/F',
    nationality: 'Marocaine',
    heightCm: 204,
    birthDate: '02/??/1995',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster',
  },
  {
    name: 'Abdelhakim Zouita',
    club: 'FUS Rabat',
    position: 'PF',
    nationality: 'Marocaine',
    heightCm: 203,
    birthDate: '08/12/1986',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster; FIBA stats',
  },
  {
    name: 'Soufiane Kourdou',
    club: 'FUS Rabat',
    position: 'C',
    nationality: 'Marocaine',
    heightCm: 211,
    birthDate: '21/05/1985',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster',
  },
  {
    name: 'Youssef Oumouh',
    club: 'FUS Rabat',
    position: 'SG',
    nationality: 'Marocaine',
    heightCm: 188,
    birthDate: '31/05/2006',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster',
  },
  {
    name: 'Ilias Aqboub',
    club: 'FUS Rabat',
    position: 'PF',
    nationality: 'Marocaine',
    heightCm: 205,
    birthDate: '25/01/2002',
    gender: 'Men',
    sourceNote: 'BAL 2026 roster',
  },
  {
    name: 'Yassine El Mahsini',
    club: 'AS Salé',
    position: 'PG',
    nationality: 'Marocaine',
    heightCm: 188,
    birthDate: '26/10/1993',
    gender: 'Men',
    sourceNote: 'FIBA 2025 qualifiers roster',
  },
  {
    name: 'Anass El Moussaoui',
    club: 'AS FAR',
    position: 'C',
    nationality: 'Marocaine',
    heightCm: 204,
    birthDate: '01/05/2000',
    gender: 'Men',
    sourceNote: 'FIBA 2025 qualifiers roster',
  },
  {
    name: 'Younes Boukichou',
    club: 'ESSM Le Portel (France)',
    position: '—',
    nationality: 'Marocaine',
    heightCm: null,
    birthDate: '22/02/2004',
    gender: 'Men',
    sourceNote: 'FIBA 2025 qualifiers roster',
  },
  {
    name: 'Kevin Bruno Franceschi',
    club: 'CEP Lorient (France)',
    position: '—',
    nationality: 'Marocaine',
    heightCm: null,
    birthDate: '05/10/1993',
    gender: 'Men',
    sourceNote: 'FIBA 2025 qualifiers; FIBA stats',
  },
  {
    name: 'Mohamed Choua',
    club: 'Club à confirmer',
    position: '—',
    nationality: 'Marocaine',
    heightCm: null,
    birthDate: '—',
    gender: 'Men',
    sourceNote: 'FIBA 2025 qualifiers team leaders',
  },
  {
    name: 'Alaoui Chaimae',
    club: 'MTB',
    position: '—',
    nationality: 'Marocaine',
    heightCm: null,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Bachar Houda',
    club: 'KACM',
    position: '—',
    nationality: 'Marocaine',
    heightCm: null,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Collins Shauqunna',
    club: 'FUS Rabat',
    position: 'PG',
    nationality: 'USA',
    heightCm: 163,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Dodson Narrie',
    club: 'FUS Rabat',
    position: 'F',
    nationality: 'USA',
    heightCm: 183,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Aly Fatma',
    club: 'IRT',
    position: 'C',
    nationality: 'Égyptienne',
    heightCm: 192,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Traore Aminata',
    club: 'MAT',
    position: 'C',
    nationality: 'Malienne',
    heightCm: 186,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Talbot Cheyenne',
    club: 'MAT',
    position: 'G',
    nationality: 'USA',
    heightCm: 170,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Bowman Denai',
    club: 'MAT',
    position: 'G',
    nationality: 'USA',
    heightCm: 175,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: "Trotter Dais'Ja",
    club: 'MAT',
    position: 'G',
    nationality: 'USA',
    heightCm: 175,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
  {
    name: 'Ummah Benedicta',
    club: 'KACM',
    position: '—',
    nationality: 'Nigériane',
    heightCm: null,
    birthDate: '—',
    gender: 'Women',
    sourceNote: 'AfroBasket Morocco women player listing 2024-25',
  },
];

// 36 match results transcribed from PDF Pages 4–5
export const MOROCCAN_MATCH_RESULTS: MoroccanMatchResult[] = [
  // DEXH 2026-27 (DBL001–DBL018)
  { date: '2026-10-11', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL001', homeTeam: 'ASC', awayTeam: 'ASS', homeScore: 47, awayScore: 77, venue: 'Casablanca', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-11', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL002', homeTeam: 'FUS', awayTeam: 'RSB', homeScore: 114, awayScore: 74, venue: 'Salé', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-12', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL003', homeTeam: 'KACM', awayTeam: 'AS FAR', homeScore: 61, awayScore: 73, venue: 'Marrakech', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-11', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL004', homeTeam: 'WAC', awayTeam: 'ASE', homeScore: 94, awayScore: 48, venue: 'Casablanca', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-12', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL005', homeTeam: 'IRT', awayTeam: 'CODM', homeScore: 72, awayScore: 70, venue: 'Tanger', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-12', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL006', homeTeam: 'MTB', awayTeam: 'MAS', homeScore: 12, awayScore: 65, venue: 'Tanger', sourceNote: 'FRMBB 2026-27 (score affiché à vérifier)', flagged: true },
  { date: '2026-10-17', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL007', homeTeam: 'FUS', awayTeam: 'ASC', homeScore: 83, awayScore: 66, venue: 'Rabat', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-19', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL008', homeTeam: 'AS FAR', awayTeam: 'ASS', homeScore: 77, awayScore: 80, venue: 'Salé', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-18', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL009', homeTeam: 'RSB', awayTeam: 'WAC', homeScore: 56, awayScore: 66, venue: 'Berkane', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-18', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL010', homeTeam: 'CODM', awayTeam: 'KACM', homeScore: 72, awayScore: 90, venue: 'Meknès', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-17', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL011', homeTeam: 'ASE', awayTeam: 'MTB', homeScore: 63, awayScore: 59, venue: 'Essaouira', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-17', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL012', homeTeam: 'MAS', awayTeam: 'IRT', homeScore: 91, awayScore: 54, venue: 'Fès', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-24', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL013', homeTeam: 'ASC', awayTeam: 'AS FAR', homeScore: 76, awayScore: 68, venue: 'Casablanca', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-26', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL014', homeTeam: 'WAC', awayTeam: 'FUS', homeScore: 61, awayScore: 51, venue: 'Casablanca', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-23', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL015', homeTeam: 'ASS', awayTeam: 'CODM', homeScore: 67, awayScore: 55, venue: 'Salé', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-24', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL016', homeTeam: 'MTB', awayTeam: 'RSB', homeScore: 65, awayScore: 84, venue: 'Tanger', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-24', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL017', homeTeam: 'KACM', awayTeam: 'MAS', homeScore: 79, awayScore: 105, venue: 'Marrakech', sourceNote: 'FRMBB 2026-27' },
  { date: '2026-10-24', competition: 'DEXH', season: 'DEXH 2026-27', matchId: 'DBL018', homeTeam: 'IRT', awayTeam: 'ASE', homeScore: 82, awayScore: 80, venue: 'Tanger', sourceNote: 'FRMBB 2026-27' },

  // DEXD 2025-26 Women (DEXD001–DEXD006)
  { date: '2025-10-25', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD001', homeTeam: 'IRAN', awayTeam: 'MAT', homeScore: 79, awayScore: 59, venue: 'Nador', sourceNote: 'FRMBB 2025-26 women' },
  { date: '2025-10-26', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD002', homeTeam: 'CODM', awayTeam: 'MTB', homeScore: 71, awayScore: 59, venue: 'Meknès', sourceNote: 'FRMBB 2025-26 women' },
  { date: '2025-10-28', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD003', homeTeam: 'AUIB', awayTeam: 'IRT', homeScore: 50, awayScore: 73, venue: 'Imzouren', sourceNote: 'FRMBB 2025-26 women' },
  { date: '2025-10-26', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD004', homeTeam: 'FUS', awayTeam: 'ASG', homeScore: 67, awayScore: 53, venue: 'Rabat', sourceNote: 'FRMBB 2025-26 women' },
  { date: '2025-10-29', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD005', homeTeam: 'RCOZ', awayTeam: 'ASC', homeScore: 34, awayScore: 104, venue: 'Khouribga', sourceNote: 'FRMBB 2025-26 women' },
  { date: '2025-10-26', competition: 'DEXD', season: 'DEXD 2025-26', matchId: 'DEXD006', homeTeam: 'RCA', awayTeam: 'AS FAR', homeScore: 27, awayScore: 65, venue: 'Casablanca', sourceNote: 'FRMBB 2025-26 women' },

  // DEXH 2024-25 Men (DEXH001–DEXH012)
  { date: '2025-10-12', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH001', homeTeam: 'IRT', awayTeam: 'ASS', homeScore: 84, awayScore: 78, venue: 'Tanger', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-12', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH002', homeTeam: 'FUS', awayTeam: 'MTB', homeScore: 79, awayScore: 54, venue: 'Rabat', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-13', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH003', homeTeam: 'MAS', awayTeam: 'ASCEBB', homeScore: 76, awayScore: 66, venue: 'Fès', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-12', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH004', homeTeam: 'ASLL', awayTeam: 'ASE', homeScore: 68, awayScore: 56, venue: '—', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-12', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH005', homeTeam: 'KACM', awayTeam: 'AS FAR', homeScore: 39, awayScore: 45, venue: 'Marrakech', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-12', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH006', homeTeam: 'WAC', awayTeam: 'CPAM', homeScore: 78, awayScore: 42, venue: 'Casablanca', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-19', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH007', homeTeam: 'FUS', awayTeam: 'IRT', homeScore: 77, awayScore: 67, venue: 'Rabat', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-20', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH008', homeTeam: 'ASCEBB', awayTeam: 'ASS', homeScore: 68, awayScore: 84, venue: 'Tantan', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-30', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH009', homeTeam: 'MTB', awayTeam: 'ASLL', homeScore: 73, awayScore: 78, venue: '—', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-19', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH010', homeTeam: 'AS FAR', awayTeam: 'MAS', homeScore: 78, awayScore: 67, venue: 'Salé', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-20', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH011', homeTeam: 'ASE', awayTeam: 'WAC', homeScore: 51, awayScore: 53, venue: 'Essaouira', sourceNote: 'FRMBB 2024-25 men' },
  { date: '2024-10-22', competition: 'DEXH', season: 'DEXH 2024-25', matchId: 'DEXH012', homeTeam: 'CPAM', awayTeam: 'KACM', homeScore: 63, awayScore: 65, venue: 'Midelt', sourceNote: 'FRMBB 2024-25 men' },
];

// Soufiane Benmhine — BAL 2026 individual game log (PDF Page 6, 7 games)
export const BENMHINE_BAL_GAME_LOG: BalGameLogEntry[] = [
  { date: '2026-05-24', opponent: 'RSSB Tigers Rwanda', phase: 'Playoffs', min: 24, pts: 5, reb: 4, ast: 5, stl: 2, blk: 0, to: 0 },
  { date: '2026-05-22', opponent: 'RSSB Tigers Rwanda', phase: 'Playoffs', min: 31.2, pts: 0, reb: 6, ast: 4, stl: 0, blk: 0, to: 1 },
  { date: '2026-05-03', opponent: 'Al Ahly Egypt', phase: 'Regular season', min: 39.3, pts: 11, reb: 2, ast: 3, stl: 1, blk: 0, to: 8 },
  { date: '2026-05-02', opponent: 'Club Africain Tunisia', phase: 'Regular season', min: 17.2, pts: 3, reb: 1, ast: 2, stl: 1, blk: 0, to: 2 },
  { date: '2026-04-29', opponent: 'ASC Ville de Dakar Senegal', phase: 'Regular season', min: 14.5, pts: 0, reb: 1, ast: 1, stl: 0, blk: 0, to: 0 },
  { date: '2026-04-26', opponent: 'Maktown Flyers Nigeria', phase: 'Regular season', min: 8.4, pts: 0, reb: 1, ast: 1, stl: 0, blk: 0, to: 1 },
  { date: '2026-04-24', opponent: "JCA Kings Côte d'Ivoire", phase: 'Regular season', min: 11.1, pts: 7, reb: 0, ast: 0, stl: 0, blk: 0, to: 0 },
];

// 12 verification sources transcribed from PDF Page 7
export const BASKETBALL_SOURCES: BasketballVerificationSource[] = [
  {
    source: 'FRMBB – DEXH 2026-27',
    url: 'https://frmbb.ma/?page_id=20368',
    contentFr: 'Calendriers, résultats, classements masculins ; scores publiés.',
    contentEn: 'Men schedules, results, and standings; published team scores.',
  },
  {
    source: 'FRMBB – DEXH 2025-26',
    url: 'https://frmbb.ma/?page_id=19778',
    contentFr: 'Résultats masculins 2025-26.',
    contentEn: 'Men team results 2025-26.',
  },
  {
    source: 'FRMBB – DEXH 2024-25',
    url: 'https://frmbb.ma/?page_id=19179',
    contentFr: 'Résultats masculins 2024-25.',
    contentEn: 'Men team results 2024-25.',
  },
  {
    source: 'FRMBB – DEXD 2025-26',
    url: 'https://frmbb.ma/?page_id=19782',
    contentFr: 'Résultats féminins 2025-26.',
    contentEn: 'Women team results 2025-26.',
  },
  {
    source: 'FRMBB – DEXD clubs',
    url: 'https://frmbb.ma/?page_id=1558',
    contentFr: 'Liste de clubs féminins affichée par la fédération.',
    contentEn: 'Women clubs listing published by the federation.',
  },
  {
    source: 'BAL – FUS Rabat roster',
    url: 'https://bal.nba.com/teams/fus-de-rabat?view=roster',
    contentFr: 'Effectif, nationalité, poste, taille, date de naissance.',
    contentEn: 'Roster, nationality, position, height, and birth date.',
  },
  {
    source: 'BAL – Soufiane Benmhine game log',
    url: 'https://bal.nba.com/statistics/players/2222486?season=2026',
    contentFr: 'Journal individuel de matchs BAL 2026 (MIN, PTS, REB, AST, STL, BLK, TO).',
    contentEn: 'Individual BAL 2026 game log (MIN, PTS, REB, AST, STL, BLK, TO).',
  },
  {
    source: 'FIBA – Morocco vs DR Congo',
    url: 'https://www.fiba.basketball/en/events/fiba-afrobasket-2025-qualifiers/games/118732-MAR-COD',
    contentFr: "Résultat 65-74, quart-temps, leaders et stats d'équipe.",
    contentEn: 'Score 65-74, quarter splits, team leaders, and team stats.',
  },
  {
    source: 'FIBA – Morocco team profile',
    url: 'https://www.fiba.basketball/en/events/fiba-afrobasket-2025-qualifiers/teams/morocco',
    contentFr: "Moyennes de joueurs de l'équipe nationale ; pas un historique complet par match.",
    contentEn: 'National-team player averages; not a full game-by-game log.',
  },
  {
    source: 'FIBA – Morocco roster PDF',
    url: 'https://reports.fiba.basketball/reports/2025/FIBA%20AfroBasket%20Qualifiers/Window%203/rosters.pdf#page=14',
    contentFr: 'Effectif et informations de joueurs pour les qualifications AfroBasket 2025.',
    contentEn: 'Roster and player details for AfroBasket 2025 qualifiers.',
  },
  {
    source: 'AfroBasket – Morocco league 2024-25',
    url: 'https://www.afrobasket.com/Morocco/Division-Excellence_2024-2025.aspx',
    contentFr: 'Clubs, effectifs de finale et classements hommes.',
    contentEn: 'Clubs, finals rosters, and men league standings.',
  },
  {
    source: 'AfroBasket – Morocco women players 2024-25',
    url: 'https://www.afrobasket.com/Morocco/Basketball-Players.aspx?Women=1&Year=2024-2025',
    contentFr: 'Répertoire de joueuses et clubs ; champs statistiques partiellement incomplets.',
    contentEn: 'Women player and club directory; some stat fields incomplete.',
  },
];
