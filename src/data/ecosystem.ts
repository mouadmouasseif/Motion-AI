export type SportCategory = 'Rowing' | 'Basketball' | 'Sailing';

export type CapabilityStatus = 'Core Focus' | 'In Development' | 'Planned';

export interface AppCapability {
  title: string;
  description: string;
  status: CapabilityStatus;
}

export const FOUNDER_WEBSITE = 'https://mouadmouasseif.vercel.app/';

export interface MotionApplication {
  id: string;
  slug: string;
  name: string;
  shortTagline: string;
  sport: SportCategory;
  discipline: string;
  categoryLabel: string;
  accentHex: string;
  secondaryHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgSoftClass: string;
  logoSrc?: string;
  logoSurface?: 'dark' | 'light' | 'badge';
  logoLayout?: 'icon' | 'horizontal';
  supportsMobileAndWeb?: boolean;
  availabilityLabel?: string;
  availabilityDetail?: string;
  heroImage: string;
  heroImageAlt: string;
  summary: string;
  overview: string;
  audience: string[];
  problemStatement: string;
  solutionApproach: string;
  capabilities: AppCapability[];
  workflowSteps: {
    step: string;
    title: string;
    detail: string;
  }[];
  liveUrl: string;
  releaseStage: string;
}

export const MOTION_APPLICATIONS: MotionApplication[] = [
  {
    id: 'rowmotion-ai',
    slug: 'rowmotion-ai',
    name: 'RowMotion AI',
    shortTagline: 'ANALYZE. IMPROVE. ROW.',
    sport: 'Rowing',
    discipline: 'Biomechanics & Performance Analysis',
    categoryLabel: 'Rowing · Biomechanics & Performance Analysis',
    accentHex: '#24D9FF',
    secondaryHex: '#8D3CFF',
    accentTextClass: 'text-[#24D9FF]',
    accentBorderClass: 'border-[#24D9FF]/30',
    accentBgSoftClass: 'bg-[#24D9FF]/10',
    logoSrc: '/images/opt/logo-rowmotion-ai.webp',
    logoSurface: 'dark',
    logoLayout: 'horizontal',
    heroImage: '/images/opt/rowmotion-ai.webp',
    heroImageAlt: 'RowMotion AI single sculler on dark water with cyan biomechanical stroke arc and joint-tracking vectors',
    summary:
      'A rowing biomechanics and performance analysis application uniting technical posture review, Cadence / Power / Speed indicators, and a Personalized AI Coach for rowers and clubs.',
    overview:
      'Rowing speed depends on repeatable technical execution across thousands of strokes. RowMotion AI translates video capture and stroke-cycle observations into actionable coaching insights—pairing posture & skeleton tracking with cadence (spm), power (W), and boat speed (km/h) indicators plus personalized AI coaching feedback for racing squads and clubs.',
    audience: ['Single & Crew Rowers', 'Rowing Coaches', 'Racing & Club Programs'],
    problemStatement:
      'On-water coaching often relies on fleeting visual observation from a launch boat, making frame-by-frame posture alignment, cadence-power correlation, and club-wide progression difficult.',
    solutionApproach:
      'RowMotion AI structures video review around the rowing stroke cycle, combining biomechanical skeleton checkpoints, cadence/power/speed metrics, and personalized AI coaching cues session after session.',
    capabilities: [
      {
        title: 'Technical & Posture Skeleton Analysis',
        description:
          'Segment catch, drive, finish, and recovery phases to review oar entry angles, spine posture, and stroke symmetry.',
        status: 'Core Focus',
      },
      {
        title: 'Performance Data (Cadence · Power · Speed)',
        description:
          'Track stroke rate (spm), output power (W), boat speed (km/h), and session-over-session technical consistency.',
        status: 'Core Focus',
      },
      {
        title: 'Personalized AI Coach',
        description:
          'Adaptive AI coaching guidance translating biomechanical observations into prioritized drills for rowers and coaches.',
        status: 'In Development',
      },
      {
        title: 'Racing & Club Squad Workflows',
        description:
          'Shared crew libraries, scull comparisons, and technical progression logs built for competitive clubs.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Capture Training Session',
        detail: 'Record on-water or ergometer footage from lateral or bow/stern coaching angles.',
      },
      {
        step: '02',
        title: 'Inspect Posture & Power Metrics',
        detail: 'Review stroke phases alongside cadence, power output, speed indicators, and skeleton checkpoints.',
      },
      {
        step: '03',
        title: 'Follow AI Coach Adjustments',
        detail: 'Apply targeted technical cues with your coach and club crew before the next outing.',
      },
    ],
    liveUrl: 'https://rowmotionai.vercel.app/',
    releaseStage: 'Live Ecosystem Application',
  },
  {
    id: 'rowmotion-race',
    slug: 'rowmotion-race',
    name: 'RowMotion RACE',
    shortTagline: 'PRECISION TIMING. FAIR COMPETITION.',
    sport: 'Rowing',
    discipline: 'Race Management',
    categoryLabel: 'Rowing · Race Management',
    accentHex: '#8D3CFF',
    secondaryHex: '#24D9FF',
    accentTextClass: 'text-[#8D3CFF]',
    accentBorderClass: 'border-[#8D3CFF]/30',
    accentBgSoftClass: 'bg-[#8D3CFF]/10',
    logoSrc: '/images/opt/logo-rowmotion-race.webp',
    logoSurface: 'dark',
    logoLayout: 'icon',
    heroImage: '/images/opt/rowmotion-race.webp',
    heroImageAlt: 'RowMotion RACE 6-lane 2000m regatta crossing glowing cyan optical finish timing beam with purple lane dividers',
    summary:
      'A rowing competition management platform engineered for 2000 m real-time timing & results, automated boat & lane draws, and offline-ready field operations without local Wi-Fi (Firebase Realtime DB).',
    overview:
      'Running a 2000 m rowing regatta requires tight coordination between start marshals, lane umpires, finish-line timers, and spectators—even at remote venues without local Wi-Fi. RowMotion RACE unifies boat & lane draws, real-time race timing, heat progression, and Firebase Realtime DB offline-resilient sync into a dedicated competition interface.',
    audience: ['Regatta Organizers', 'Race Officials & Timers', 'Rowing Federations & Clubs'],
    problemStatement:
      'Fragmented spreadsheets, manual lane draws, unreliable lakeside Wi-Fi, and delayed result sheets create bottlenecks at multi-heat 2000 m rowing events.',
    solutionApproach:
      'RowMotion RACE centralizes 2000 m heat schedules, automated boat/lane draws, split/finish capture, and offline-ready Firebase Realtime DB synchronization from start pontoon to podium.',
    capabilities: [
      {
        title: 'Real-Time 2000m Timing & Results',
        description:
          'Capture 6-lane starts, intermediate splits, and finish-line times across 2000 m courses with instant live standings.',
        status: 'Core Focus',
      },
      {
        title: 'Boat & Lane Draw Automation',
        description:
          'Fair, structured random and seeded draws for boat classes, heats, repechages, and 6-lane finals.',
        status: 'Core Focus',
      },
      {
        title: 'Offline-Ready Field Mode (Firebase Realtime DB)',
        description:
          'Resilient competition sync designed to operate on the water without local Wi-Fi and reconcile automatically via Firebase Realtime DB.',
        status: 'In Development',
      },
      {
        title: 'Multi-Station Judge Sync',
        description:
          'Direct coordination between start marshals, umpire launches, and finish tower officials.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Generate Boat & Lane Draws',
        detail: 'Configure boat categories, run fair lane draws across 6 lanes, and publish heat timetables.',
      },
      {
        step: '02',
        title: 'Time 2000m Races Anywhere',
        detail: 'Record starts and finish crossings on the dock with Firebase Realtime DB offline-ready resilience.',
      },
      {
        step: '03',
        title: 'Publish Verified Results',
        detail: 'Share clear lane rankings, margins, and progression brackets immediately after official sign-off.',
      },
    ],
    liveUrl: 'https://rowmotion-race.vercel.app/',
    releaseStage: 'Live Ecosystem Application',
  },
  {
    id: 'basketmotion-ai',
    slug: 'basketmotion-ai',
    name: 'BasketMotion AI',
    shortTagline: 'ANALYZE. IMPROVE. DOMINATE.',
    sport: 'Basketball',
    discipline: 'AI Performance Analysis',
    categoryLabel: 'Basketball · AI Performance Analysis',
    accentHex: '#FF6B1A',
    secondaryHex: '#24D9FF',
    accentTextClass: 'text-[#FF6B1A]',
    accentBorderClass: 'border-[#FF6B1A]/30',
    accentBgSoftClass: 'bg-[#FF6B1A]/10',
    logoSrc: '/images/opt/logo-basketmotion.webp',
    logoSurface: 'dark',
    logoLayout: 'icon',
    supportsMobileAndWeb: true,
    availabilityLabel: 'Mobile · Online & Offline',
    availabilityDetail: 'Now available as a mobile app and online with built-in offline mode for court-side use anywhere.',
    heroImage: '/images/opt/basketmotion-ai.webp',
    heroImageAlt: 'BasketMotion AI shooter mid-air with orange parabolic shot arc, glowing floor heatmap zones, and cyan pose vectors',
    summary:
      'Now available on mobile, online, and in offline mode: a basketball AI performance platform uniting movement & stats analysis, interactive Shot Chart Heatmaps, a Personalized AI Coach, and dedicated workflows for 1v1, 3v3, and 5v5 teams & tournaments.',
    overview:
      'Basketball development thrives on purposeful film and shot-data review across every game format—even in gyms without Wi-Fi. Now available as a mobile app, online in the browser, and with full offline mode, BasketMotion AI empowers players, coaches, and tournament organizers to break down 1v1 drills, 3v3 half-court games, and 5v5 matchups with Shot Chart Heatmaps, shooting arc tracking, movement stats, and Personalized AI Coach feedback.',
    audience: ['Basketball Players', 'Skills & Team Coaches', '1v1 / 3v3 / 5v5 Leagues & Academies'],
    problemStatement:
      'Raw court footage and fragmented box scores fail to show where players shoot best, how release mechanics hold up under pressure, or how stats carry across 1v1, 3v3, and 5v5 play—especially on outdoor courts or gyms without reliable internet.',
    solutionApproach:
      'BasketMotion AI streamlines video & shot tracking with offline-ready court capture, visual Shot Chart Heatmaps, format-aware team/tournament logs (1v1 / 3v3 / 5v5), and Personalized AI Coach recommendations.',
    capabilities: [
      {
        title: 'Video & Shot Tracking Heatmap',
        description:
          'Interactive half-court Shot Chart Heatmap visualizing make/miss zones, shooting percentages, and release trajectories.',
        status: 'Core Focus',
      },
      {
        title: '1v1 / 3v3 / 5v5 Teams & Tournaments',
        description:
          'Flexible match tracking, roster management, and performance stats tailored for solo, 3x3 streetball, and full 5v5 play.',
        status: 'Core Focus',
      },
      {
        title: 'Offline Court-Side Mode',
        description:
          'Log games, track shots, and run training workflows offline without Wi-Fi or mobile data, then access your ecosystem online.',
        status: 'Core Focus',
      },
      {
        title: 'Movement Analysis & AI Coach',
        description:
          'Inspect court spacing, deceleration footwork, and shooting posture frame by frame with Personalized AI Coach feedback.',
        status: 'In Development',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Launch Online or Offline',
        detail: 'Open BasketMotion AI on mobile or web, tag your 1v1, 3v3, or 5v5 session, and track courtside even without Wi-Fi.',
      },
      {
        step: '02',
        title: 'Inspect Shot Chart & Mechanics',
        detail: 'Review interactive court heatmaps, release angles, and movement stats frame by frame.',
      },
      {
        step: '03',
        title: 'Execute AI Coach Drills',
        detail: 'Apply Personalized AI Coach insights to dominate high-value spots on the floor.',
      },
    ],
    liveUrl: 'https://basketmotion-ai.vercel.app/',
    releaseStage: 'Mobile App · Online & Offline',
  },
  {
    id: 'sailmotion-ai',
    slug: 'sailmotion-ai',
    name: 'SailMotion AI',
    shortTagline: 'ANALYZE. ADAPT. SAIL.',
    sport: 'Sailing',
    discipline: 'Biomechanics & Performance Analysis',
    categoryLabel: 'Sailing · Biomechanics & Performance Analysis',
    accentHex: '#24D9FF',
    secondaryHex: '#8D3CFF',
    accentTextClass: 'text-[#24D9FF]',
    accentBorderClass: 'border-[#24D9FF]/30',
    accentBgSoftClass: 'bg-[#24D9FF]/10',
    logoSrc: '/images/opt/logo-sailmotion-ai.webp',
    logoSurface: 'dark',
    logoLayout: 'horizontal',
    heroImage: '/images/opt/sailmotion-ai.webp',
    heroImageAlt: 'SailMotion AI Olympic ILCA dinghy hiking upwind with glowing cyan aerodynamic wind streamlines across the sail',
    summary:
      'A sailing performance and technique platform combining MediaPipe Computer Vision, ILCA class strategy & conditions analysis, and Personalized AI Coaching for dinghy sailors.',
    overview:
      'In ILCA and performance dinghy sailing, sailor posture, sail angle, and hull balance operate as one dynamic system. SailMotion AI pairs on-water video review with MediaPipe Computer Vision pose & rig tracking—analyzing sail angle (°), speed (kts/nds), stability (%), wind strategy, and personalized progression.',
    audience: ['ILCA & Dinghy Sailors', 'Sailing Coaches', 'National & Club Squads'],
    problemStatement:
      'On-water maneuvers happen rapidly amid shifting wind and swell, making it hard to measure how hiking posture and sail trim impact hull stability and boat speed.',
    solutionApproach:
      'SailMotion AI connects MediaPipe computer-vision keypoint overlays with ILCA-focused maneuver breakdown, strategy/condition context, and Personalized AI Coaching cues.',
    capabilities: [
      {
        title: 'AI & Computer Vision (MediaPipe)',
        description:
          'MediaPipe body and rig tracking overlay measuring sailor hiking posture, sail angle (°), and dynamic heel stability.',
        status: 'Core Focus',
      },
      {
        title: 'ILCA Strategy & Wind Conditions',
        description:
          'Analyze upwind VMG legs, roll-tacks, gybes, and mark roundings tailored to ILCA class aerodynamics and sea state.',
        status: 'Core Focus',
      },
      {
        title: 'Video & Technique Breakdown',
        description:
          'Frame-by-frame review of body weight transitions, sail trim adjustments, and speed retention (kts).',
        status: 'In Development',
      },
      {
        title: 'Personalized AI Coach',
        description:
          'Individual progression roadmap adapting technical recommendations to wind strength and maneuver repeatability.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Capture On-Water ILCA Sessions',
        detail: 'Record upwind/downwind training legs and maneuver drills from the coach boat or deck.',
      },
      {
        step: '02',
        title: 'Run MediaPipe Vision Scan',
        detail: 'Inspect skeleton posture, sail angle, speed, and stability metrics across every tack and gybe.',
      },
      {
        step: '03',
        title: 'Adapt Strategy & Progress',
        detail: 'Translate AI Coach insights into sharper trim and boat-handling across changing conditions.',
      },
    ],
    liveUrl: 'https://sailmotion-ai.vercel.app/',
    releaseStage: 'Live Ecosystem Application',
  },
  {
    id: 'sailmotion-race',
    slug: 'sailmotion-race',
    name: 'SailMotion RACE',
    shortTagline: 'RACE MANAGEMENT. LIVE RESULTS. FAIR PLAY.',
    sport: 'Sailing',
    discipline: 'Race Management',
    categoryLabel: 'Sailing · Race Management',
    accentHex: '#24D9FF',
    secondaryHex: '#8D3CFF',
    accentTextClass: 'text-[#24D9FF]',
    accentBorderClass: 'border-[#24D9FF]/30',
    accentBgSoftClass: 'bg-[#24D9FF]/10',
    logoSrc: '/images/opt/logo-sailmotion-race.webp',
    logoSurface: 'dark',
    logoLayout: 'horizontal',
    heroImage: '/images/opt/sailmotion-race.webp',
    heroImageAlt: 'SailMotion RACE fleet of ILCA dinghies rounding glowing violet windward mark with cyan tactical laylines',
    summary:
      'A regatta management platform built around World Sailing & ILCA rules, featuring Draw & Boat List coordination, interactive course maps, real-time timing, and Live Results.',
    overview:
      'Managing multi-fleet ILCA and club regattas demands strict adherence to World Sailing & ILCA rules alongside clean start sequences, mark roundings, and transparent scoring. SailMotion RACE unifies Draw & Boat Lists, tactical course monitoring, finish logging, and instant Live Results for committees and competitors.',
    audience: ['Yacht Clubs & Regatta Committees', 'Principal Race Officers', 'ILCA & Fleet Competitors'],
    problemStatement:
      'Paper notice boards, manual fleet draws, and delayed rule/scoring updates slow down regatta operations on busy multi-race days.',
    solutionApproach:
      'SailMotion RACE brings World Sailing & ILCA rule compliance, Draw & Boat Lists, live course tracking, and instant standings into one operational hub.',
    capabilities: [
      {
        title: 'World Sailing & ILCA Rules Compliance',
        description:
          'Built-in regatta logic aligned with World Sailing Racing Rules of Sailing and ILCA class scoring workflows.',
        status: 'Core Focus',
      },
      {
        title: 'Draw & Boat List Management',
        description:
          'Automate fleet splits, sail-number check-ins, flight draws, and official boat lists prior to first warning signal.',
        status: 'Core Focus',
      },
      {
        title: 'Timing & Live Results Publication',
        description:
          'Record class starts, mark roundings, and finish crossings on the water with real-time standings.',
        status: 'In Development',
      },
      {
        title: 'Interactive Regatta Course Map',
        description:
          'Live course view displaying windward/leeward marks, leg geometry, and fleet progression.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Publish Draw & Boat List',
        detail: 'Organize ILCA fleets, sail numbers, and division assignments aligned with World Sailing rules.',
      },
      {
        step: '02',
        title: 'Run Start, Course & Finish Ops',
        detail: 'Monitor warning signals, mark roundings, and finish-line order directly from the committee boat.',
      },
      {
        step: '03',
        title: 'Share Instant Live Results',
        detail: 'Publish verified race-by-race and overall series standings for competitors and clubs.',
      },
    ],
    liveUrl: 'https://sailmotion-race.vercel.app/',
    releaseStage: 'Live Ecosystem Application',
  },
];

export interface TechPillar {
  index: string;
  title: string;
  status: CapabilityStatus;
  summary: string;
  focusAreas: string[];
}

export const TECHNOLOGY_PILLARS: TechPillar[] = [
  {
    index: '01',
    title: 'Artificial Intelligence',
    status: 'In Development',
    summary:
      'Applied machine learning models designed to surface meaningful movement patterns and reduce manual review overhead for coaches and athletes.',
    focusAreas: ['Pattern recognition in training film', 'Structured coaching summaries', 'Adaptive technical feedback'],
  },
  {
    index: '02',
    title: 'Computer Vision',
    status: 'Planned',
    summary:
      'Visual detection pipelines engineered to identify athletes, equipment geometry, and court or water reference points directly from standard video.',
    focusAreas: ['Pose & joint angle estimation', 'Oar, ball, and hull tracking', 'Spatial court and course calibration'],
  },
  {
    index: '03',
    title: 'Video Analysis',
    status: 'Core Focus',
    summary:
      'Frame-accurate video workflows built around real coaching habits—allowing side-by-side review, sequence clipping, and targeted annotations.',
    focusAreas: ['Frame-by-frame playback review', 'Phase-based clip organization', 'Coach-to-athlete visual notes'],
  },
  {
    index: '04',
    title: 'Biomechanics',
    status: 'Core Focus',
    summary:
      'Sport-specific movement frameworks translating posture, timing, and force-application mechanics into clear, actionable technique indicators.',
    focusAreas: ['Stroke and maneuver sequencing', 'Symmetry and posture alignment', 'Injury-aware movement efficiency'],
  },
  {
    index: '05',
    title: 'Performance Data',
    status: 'In Development',
    summary:
      'Unified session metrics connecting qualitative video observations with quantitative consistency indicators across training cycles.',
    focusAreas: ['Longitudinal progress tracking', 'Session-to-session comparisons', 'Clear, clutter-free reporting'],
  },
  {
    index: '06',
    title: 'Race Management',
    status: 'Core Focus',
    summary:
      'Operational software infrastructure supporting regatta scheduling, race-day timing coordination, and transparent results publication.',
    focusAreas: ['Heat & fleet progression logic', 'Finish-line timing workflows', 'Accessible live standings'],
  },
];

export interface BrandValue {
  index: string;
  title: string;
  description: string;
}

export const BRAND_VALUES: BrandValue[] = [
  {
    index: '01',
    title: 'Sports-Focused Innovation',
    description:
      'Every interface is shaped by real athletic contexts—built around how rowers, basketball players, sailors, and race officials actually train and compete.',
  },
  {
    index: '02',
    title: 'Data-Driven Insights',
    description:
      'Information is only valuable when it clarifies action. We prioritize clear technical signals over noisy dashboards and vanity metrics.',
  },
  {
    index: '03',
    title: 'Multi-Sport Ecosystem',
    description:
      'Five specialized applications united under one coherent architecture, sharing core video, biomechanics, and competition engineering.',
  },
  {
    index: '04',
    title: 'Tools for Athletes & Coaches',
    description:
      'Designed to strengthen the collaboration between athlete execution and coaching insight—never to replace human judgment.',
  },
  {
    index: '05',
    title: 'Continuous Improvement',
    description:
      'Performance is built through iteration. Both our platform roadmap and our analysis tools evolve through steady testing and sports feedback.',
  },
];

export function getApplicationBySlug(slug: string): MotionApplication | undefined {
  return MOTION_APPLICATIONS.find((app) => app.slug === slug);
}
