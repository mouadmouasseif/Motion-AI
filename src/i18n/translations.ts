import {
  BRAND_VALUES,
  BrandValue,
  MOTION_APPLICATIONS,
  MotionApplication,
  SportCategory,
  TECHNOLOGY_PILLARS,
  TechPillar,
  CapabilityStatus,
} from '../data/ecosystem';

export type Language = 'en' | 'fr';

export interface PreviewModuleCopy {
  workspaceLabel: string;
  toolbarTabs: string[];
  rows: { label: string; context: string; tag: string }[];
  timelineLabel: string;
}

export interface SiteTranslations {
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    appTitleSuffix: string;
  };
  nav: {
    home: string;
    ecosystem: string;
    applications: string;
    technology: string;
    about: string;
    contact: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchClear: string;
    searchEmpty: string;
    searchAppsGroup: string;
    searchTechGroup: string;
    perfSyncLabel: string;
    perfSyncActive: string;
    perfSyncIdle: string;
  };
  hero: {
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    sportsRowing: string;
    sportsBasketball: string;
    sportsSailing: string;
    foundedBy: string;
    visualKicker: string;
    visualTitle: string;
    visualCount: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Title: string;
    pillar2Body: string;
    mapEyebrow: string;
    mapTitle: string;
    mapBody: string;
  };
  showcase: {
    eyebrow: string;
    title: string;
    subtitle: string;
    pause: string;
    resume: string;
    prev: string;
    next: string;
    uiPreviewBadge: string;
    inspectDetails: string;
    hideDetails: string;
    hoverHint: string;
    close: string;
    builtFor: string;
    openLiveApp: string;
    exploreApp: string;
    syncingBadge: string;
    miniUi: {
      shotAnalysis: string;
      shotAccuracy: string;
      formatsLabel: string;
      aiCoachActive: string;
      cadenceLabel: string;
      powerLabel: string;
      speedLabel: string;
      sailAngleLabel: string;
      stabilityLabel: string;
      mediapipeLabel: string;
      courseMapLabel: string;
      windwardMark: string;
      leewardMark: string;
      rulesBadge: string;
      drawBoatList: string;
      lanes2000m: string;
      laneDrawLabel: string;
      offlineSyncLabel: string;
    };
  };
  studio3d: {
    eyebrow: string;
    title: string;
    subtitle: string;
    orbitHint: string;
    controlsLabel: string;
    hideControls: string;
    showControls: string;
    playMotion: string;
    pauseMotion: string;
    autoOrbit: string;
    resetView: string;
    fallbackTitle: string;
    fallbackBody: string;
    cameras: {
      perspective: string;
      top: string;
      side: string;
    };
    finishes: {
      studio: string;
      wireframe: string;
      skeleton: string;
    };
    scenes: {
      core: { tab: string; kicker: string; title: string; description: string };
      rowing: { tab: string; kicker: string; title: string; description: string };
      basketball: { tab: string; kicker: string; title: string; description: string };
      sailing: { tab: string; kicker: string; title: string; description: string };
    };
  };
  apps: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    sportLabels: Record<SportCategory, string>;
    keyCapabilities: string;
    openApp: string;
    exploreApp: string;
    statusLabels: Record<CapabilityStatus, string>;
  };
  technology: {
    eyebrow: string;
    title: string;
    subtitle: string;
    manifestoMain: string;
    manifestoSub: string;
    scanToggleOn: string;
    scanToggleOff: string;
    scanTitle: string;
    scanJointsLabel: string;
    legendCoreTitle: string;
    legendCoreDesc: string;
    legendDevTitle: string;
    legendDevDesc: string;
    legendPlannedTitle: string;
    legendPlannedDesc: string;
    stackEyebrow: string;
    stackTitle: string;
    stackItems: {
      code: string;
      title: string;
      tag: string;
      detail: string;
    }[];
  };
  metrics: {
    eyebrow: string;
    title: string;
    subtitle: string;
    simulatedTag: string;
    syncingBadge: string;
    refreshButton: string;
    refreshing: string;
    loadingText: string;
    errorText: string;
    retryButton: string;
    tabs: {
      all: string;
      rowing: string;
      basketball: string;
      sailing: string;
    };
    views: {
      athletes: string;
      teams: string;
    };
    kpis: {
      sessions: string;
      avgPower: string;
      avgShotAccuracy: string;
      avgSailSpeed: string;
      stability: string;
    };
    charts: {
      allTrendTitle: string;
      allTrendSubtitle: string;
      rowingTrendTitle: string;
      rowingTrendSubtitle: string;
      basketballTrendTitle: string;
      basketballTrendSubtitle: string;
      sailingTrendTitle: string;
      sailingTrendSubtitle: string;
      comparisonTitle: string;
      comparisonTitleTeams: string;
      comparisonSubtitleRowing: string;
      comparisonSubtitleBasketball: string;
      comparisonSubtitleSailing: string;
      comparisonSubtitleAll: string;
      comparisonSubtitleTeams: string;
      rowingIndexLabel: string;
      basketballIndexLabel: string;
      sailingIndexLabel: string;
      consistencyLabel: string;
      topPowerLabel: string;
      avgPowerLabel: string;
      topAccuracyLabel: string;
      avgAccuracyLabel: string;
      topSpeedLabel: string;
      avgSpeedLabel: string;
      aiScoreLabel: string;
      stabilityLabel: string;
    };
    table: {
      titleRowing: string;
      titleBasketball: string;
      titleSailing: string;
      titleAll: string;
      titleTeams: string;
      rankCol: string;
      athleteCol: string;
      teamCol: string;
      sportCol: string;
      classCol: string;
      primaryColRowing: string;
      primaryColBasketball: string;
      primaryColSailing: string;
      telemetryColRowing: string;
      telemetryColBasketball: string;
      telemetryColSailing: string;
      scoreCol: string;
      deltaCol: string;
      compareCol: string;
      launchRowing: string;
      launchBasketball: string;
      launchSailing: string;
      searchPlaceholder: string;
      allTeams: string;
      exportCsv: string;
      resetFilters: string;
      emptyText: string;
      compareHint: string;
    };
  };
  why: {
    eyebrow: string;
    title: string;
    subtitle: string;
    communityKicker: string;
    communityLine: string;
  };
  founder: {
    eyebrow: string;
    role: string;
    bio1: string;
    bio2: string;
    focusLabel: string;
    focusValue: string;
    engineeringLabel: string;
    engineeringValue: string;
    sportsLabel: string;
    sportsValue: string;
    visitWebsite: string;
    signatureLine: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    directTitle: string;
    directBody: string;
    founderSiteTitle: string;
    socialTitle: string;
    socialNotes: Record<string, string>;
    formNameLabel: string;
    formNamePlaceholder: string;
    formEmailLabel: string;
    formEmailPlaceholder: string;
    formSubjectLabel: string;
    formSubjectPlaceholder: string;
    formMessageLabel: string;
    formMessagePlaceholder: string;
    requiredNote: string;
    submitButton: string;
    errName: string;
    errEmailMissing: string;
    errEmailInvalid: string;
    errSubject: string;
    errMessage: string;
    successTitle: string;
    successBodyBefore: string;
    successBodyMid: string;
    successBodyAfter: string;
    sendAnother: string;
  };
  telemetry: {
    title: string;
    simulatedTag: string;
    processingSpeed: string;
    dataThroughput: string;
    frameTimeSuffix: string;
    keypointsSuffix: string;
    throughputGraphLabel: string;
    pause: string;
    resume: string;
    collapse: string;
    expand: string;
    streams: {
      rowing: { label: string; detail: string };
      basketball: { label: string; detail: string };
      sailing: { label: string; detail: string };
    };
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    filterAll: string;
    categories: {
      ecosystem: string;
      integration: string;
      roadmap: string;
    };
    items: {
      id: string;
      category: 'ecosystem' | 'integration' | 'roadmap';
      question: string;
      answer: string;
    }[];
  };
  devConsole: {
    title: string;
    probeButton: string;
    pause: string;
    resume: string;
    close: string;
    systemSection: string;
    renderFps: string;
    frameDelta: string;
    jsHeap: string;
    domNodes: string;
    domReady: string;
    profilerSection: string;
    noProfilerData: string;
    latencySection: string;
    probeMode: string;
    statusLabels: {
      idle: string;
      probing: string;
      reachable: string;
      restricted: string;
    };
  };
  footer: {
    summary: string;
    developedBy: string;
    role: string;
    quickLinksTitle: string;
    aboutFounderLink: string;
    applicationsTitle: string;
    copyrightPrefix: string;
    rightsReserved: string;
    foundedBy: string;
  };
  detail: {
    backToEcosystem: string;
    launchPrefix: string;
    contactPrefix: string;
    ecosystemLabel: string;
    developedBy: string;
    contextEyebrow: string;
    challengeTitle: string;
    approachEyebrow: string;
    approachTitle: string;
    capabilitiesEyebrow: string;
    capabilitiesTitle: string;
    designedFor: string;
    workflowEyebrow: string;
    workflowTitlePrefix: string;
    workflowTitleSuffix: string;
    exploreOthers: string;
    viewApp: string;
    partOfEcosystem: string;
    sandbox: {
      eyebrow: string;
      titlePrefix: string;
      basket: {
        subtitle: string;
        formatLabel: string;
        zonePrompt: string;
        attempts: string;
        accuracy: string;
        coachCue: string;
        zones: {
          id: string;
          label: string;
          cue: string;
        }[];
      };
      rowAi: {
        subtitle: string;
        cadenceSlider: string;
        driveSlider: string;
        estPower: string;
        estSpeed: string;
        est2000m: string;
        coachCue: string;
        cueHigh: string;
        cueOptimal: string;
        cueLow: string;
      };
      rowRace: {
        subtitle: string;
        shuffleDraw: string;
        startRace: string;
        resetRace: string;
        offlineToggleOn: string;
        offlineToggleOff: string;
        queuedNote: string;
        syncedNote: string;
        laneCol: string;
        crewCol: string;
        distanceCol: string;
        elapsedCol: string;
        finishStatus: string;
        racingStatus: string;
        readyStatus: string;
      };
      sailAi: {
        subtitle: string;
        windSlider: string;
        heelSlider: string;
        sailAngle: string;
        boatSpeed: string;
        stability: string;
        coachCue: string;
        cueFlat: string;
        cueBalanced: string;
        cueOverheeled: string;
      };
      sailRace: {
        subtitle: string;
        runDraw: string;
        advanceLeg: string;
        legLabels: string[];
        boatCol: string;
        flightCol: string;
        markCol: string;
        ptsCol: string;
      };
    };
    biomechanics: {
      eyebrow: string;
      title: string;
      subtitle: string;
      d3Tag: string;
      phaseLabel: string;
      playLabel: string;
      pauseLabel: string;
      resetLabel: string;
      skeletalTitle: string;
      chartTitle: string;
      cycleAxisLabel: string;
      angleAxisLabel: string;
      primaryJointLabel: Record<'Rowing' | 'Basketball' | 'Sailing', string>;
      secondaryJointLabel: Record<'Rowing' | 'Basketball' | 'Sailing', string>;
      tertiaryJointLabel: Record<'Rowing' | 'Basketball' | 'Sailing', string>;
      phaseSummary: Record<'Rowing' | 'Basketball' | 'Sailing', string[]>;
    };
    visionScan: {
      eyebrow: string;
      title: string;
      subtitle: string;
      liveTag: string;
      pauseStream: string;
      resumeStream: string;
      modePose: string;
      modeVector: string;
      confidenceLabel: string;
      fpsLabel: string;
      frameLabel: string;
      scanningStatus: string;
      pausedStatus: string;
      metrics: Record<
        'Rowing' | 'Basketball' | 'Sailing',
        { label: string; unit: string }[]
      >;
    };
  };
}

export const TRANSLATIONS: Record<Language, SiteTranslations> = {
  en: {
    seo: {
      defaultTitle: 'MOTION AI — Sports Performance, Biomechanics & Race Tech',
      defaultDescription:
        'MOTION AI is a unified sports technology ecosystem by Mouad Mouasseif: RowMotion AI, RowMotion RACE, BasketMotion AI, SailMotion AI, and SailMotion RACE.',
      appTitleSuffix: 'MOTION AI — Developed by Mouad Mouasseif',
    },
    nav: {
      home: 'Home',
      ecosystem: 'Ecosystem',
      applications: 'Applications',
      technology: 'Technology',
      about: 'About',
      contact: 'Contact',
      cta: 'Explore Applications',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      languageLabel: 'Language selector',
      searchLabel: 'Search MOTION AI ecosystem',
      searchPlaceholder: 'Search apps or tech...',
      searchClear: 'Clear search',
      searchEmpty: 'No matching applications or technology features.',
      searchAppsGroup: 'Applications',
      searchTechGroup: 'Technology & Lab',
      perfSyncLabel: 'Toggle Performance Sync across dashboard widgets and charts',
      perfSyncActive: 'Sync On',
      perfSyncIdle: 'Perf Sync',
    },
    hero: {
      eyebrow: 'ANALYZE. IMPROVE. WIN.',
      headlinePrefix: 'TURN DATA INTO',
      headlineAccent: 'PERFORMANCE.',
      subtitle:
        'One ecosystem. Five applications. One vision: transforming sports data into meaningful performance insights.',
      primaryCta: 'Explore Our Applications',
      secondaryCta: 'Discover MOTION AI',
      sportsRowing: 'Rowing',
      sportsBasketball: 'Basketball',
      sportsSailing: 'Sailing',
      foundedBy: 'Founded & Developed by Mouad Mouasseif',
      visualKicker: 'Unified Sports-Tech Architecture',
      visualTitle: 'Built for the Future of Sport',
      visualCount: '05 Applications · 03 Sports',
    },
    about: {
      eyebrow: 'About MOTION AI',
      title: 'One Unified Ecosystem for Performance & Competition.',
      lead: 'MOTION AI connects sports science, artificial intelligence and performance technology to help athletes, coaches and organizations understand movement and improve performance.',
      body: 'Rather than building generic fitness software, MOTION AI creates dedicated tools shaped around the biomechanics, coaching workflows, and race-day realities of specific sports—starting with rowing, basketball, and sailing.',
      pillar1Title: '01. Performance & Technique',
      pillar1Body:
        'RowMotion AI, BasketMotion AI, and SailMotion AI focus on video-based review, athlete movement analysis, and structured technical progression.',
      pillar2Title: '02. Competition & Timing',
      pillar2Body:
        'RowMotion RACE and SailMotion RACE bring clarity to race-day organization—from heat scheduling and on-water monitoring to official results.',
      mapEyebrow: 'Ecosystem Architecture',
      mapTitle: 'One Brand. Five Sports-Tech Tools.',
      mapBody:
        'Each MOTION AI application operates independently with a visual identity and workflow tailored to its sport, while sharing a consistent engineering foundation across video analysis, biomechanics, and race operations.',
    },
    showcase: {
      eyebrow: 'Application Showcase',
      title: 'Preview All Five Platforms in Motion.',
      subtitle:
        'Cycle through RowMotion, BasketMotion, and SailMotion previews. Hover or focus any preview stage to inspect capabilities and launch directly.',
      pause: 'Pause showcase rotation',
      resume: 'Resume showcase rotation',
      prev: 'Previous application preview',
      next: 'Next application preview',
      uiPreviewBadge: 'UI Preview',
      inspectDetails: 'Inspect Details',
      hideDetails: 'Hide Details',
      hoverHint: 'Hover stage for full details',
      close: 'Close',
      builtFor: 'Built for',
      openLiveApp: 'Open Live App',
      exploreApp: 'Explore Application',
      syncingBadge: 'Synchronizing…',
      miniUi: {
        shotAnalysis: 'Shot Chart Heatmap',
        shotAccuracy: 'Shot Accuracy',
        formatsLabel: '1v1 · 3v3 · 5v5',
        aiCoachActive: 'Personalized AI Coach',
        cadenceLabel: 'Cadence',
        powerLabel: 'Power',
        speedLabel: 'Speed',
        sailAngleLabel: 'Sail Angle',
        stabilityLabel: 'Stability',
        mediapipeLabel: 'MediaPipe CV · ILCA',
        courseMapLabel: 'Regatta Course Map',
        windwardMark: 'Windward Mark',
        leewardMark: 'Leeward Gate',
        rulesBadge: 'World Sailing & ILCA Rules',
        drawBoatList: 'Draw & Boat List Synced',
        lanes2000m: '2000 m · 6 Lanes Live Timing',
        laneDrawLabel: 'Lane Draw',
        offlineSyncLabel: 'Offline-Ready · Firebase Realtime DB',
      },
    },
    studio3d: {
      eyebrow: 'Interactive 3D Lab',
      title: 'Explore MOTION AI in Spatial 3D.',
      subtitle:
        'Orbit real-time 3D biomechanical scenes across the MOTION AI core and all three sports disciplines. Switch between Cyber Studio, Wireframe Scan, and Skeleton Keypoints to inspect joints and vectors.',
      orbitHint: 'Drag to orbit · Scroll to zoom · Tap model to pulse',
      controlsLabel: '3D Viewport Controls',
      hideControls: 'Hide Controls',
      showControls: 'Show Controls',
      playMotion: 'Play',
      pauseMotion: 'Pause',
      autoOrbit: 'Auto-Orbit',
      resetView: 'Reset camera view',
      fallbackTitle: 'Interactive 3D Preview Unavailable',
      fallbackBody:
        'Hardware or WebGL rendering is restricted on this device. All five MOTION AI applications remain fully accessible below.',
      cameras: {
        perspective: 'Perspective',
        top: 'Top',
        side: 'Side',
      },
      finishes: {
        studio: 'Cyber Studio',
        wireframe: 'Wireframe Scan',
        skeleton: 'Skeleton Keypoints',
      },
      scenes: {
        core: {
          tab: 'MOTION Core',
          kicker: 'Official Logo · Multi-Domain Orbit',
          title: 'MOTION AI Core',
          description:
            'Sculptural 3D M emblem orbited by basketball, ILCA sailing, rowing, live telemetry data bars, and kinematic analysis nodes.',
        },
        rowing: {
          tab: 'Rowing 3D',
          kicker: 'RowMotion AI & RowMotion RACE',
          title: 'Single Scull Stroke',
          description:
            'Interactive single scull shell with articulated oar stroke cycle, cyan blade arc, and regatta finish markers.',
        },
        basketball: {
          tab: 'Basketball 3D',
          kicker: 'BasketMotion AI',
          title: 'Shot Arc Mechanics',
          description:
            'Court hoop assembly and parabolic release-to-swish flight path tracked across 16 motion keypoints.',
        },
        sailing: {
          tab: 'Sailing 3D',
          kicker: 'SailMotion AI & SailMotion RACE',
          title: 'Dinghy & Wind Vector',
          description:
            'Planing racing dinghy with cambered laminate sails, dynamic heel response, and tactical wind streamlines.',
        },
      },
    },
    apps: {
      eyebrow: 'The Five Applications',
      title: 'Specialized Tools Across Three Sports.',
      subtitle:
        'Explore each independent application within the MOTION AI ecosystem—built for technical analysis or race-day execution.',
      filterAll: 'All Applications',
      sportLabels: {
        Rowing: 'Rowing',
        Basketball: 'Basketball',
        Sailing: 'Sailing',
      },
      keyCapabilities: 'Key Capabilities',
      openApp: 'Open App',
      exploreApp: 'Explore Application',
      statusLabels: {
        'Core Focus': 'Core Focus',
        'In Development': 'In Development',
        Planned: 'Planned',
      },
    },
    technology: {
      eyebrow: 'Technology Ecosystem',
      title: 'Engineered for Movement Clarity & Race Precision.',
      subtitle:
        'MOTION AI integrates six technical disciplines across its five applications. Core video and race-operations modules form our active foundation, while automated AI and computer-vision layers are clearly marked as in development or planned on our roadmap.',
      manifestoMain: 'SPORTS. TECHNOLOGY. INTELLIGENCE.',
      manifestoSub: 'AI for sport. Technology for performance.',
      scanToggleOn: 'Hide Keypoints',
      scanToggleOff: 'AI Vision Scan',
      scanTitle: 'MediaPipe Pose Vectors',
      scanJointsLabel: '14 Biomechanical Keypoints · Angles Tracked',
      legendCoreTitle: 'Core Focus:',
      legendCoreDesc: 'Foundational product workflows',
      legendDevTitle: 'In Development:',
      legendDevDesc: 'Active engineering build',
      legendPlannedTitle: 'Planned:',
      legendPlannedDesc: 'Conceptual roadmap capability',
      stackEyebrow: 'Field Stack & Compliance',
      stackTitle: 'Production Standards Built for Real Venues.',
      stackItems: [
        {
          code: '01',
          title: 'MediaPipe Computer Vision',
          tag: 'SailMotion · RowMotion · BasketMotion',
          detail:
            'Client-side biomechanical pose keypoints, limb vectors, and sail angle detection directly from standard coaching footage.',
        },
        {
          code: '02',
          title: 'Firebase Realtime DB (Offline-Ready)',
          tag: 'RowMotion RACE · Live Sync',
          detail:
            'Event-day timing resilience on docks and beaches without local Wi-Fi, syncing standings as soon as connectivity returns.',
        },
        {
          code: '03',
          title: 'World Sailing & ILCA Rules',
          tag: 'SailMotion RACE · Class Compliant',
          detail:
            'Official fleet divisions, Draw & Boat Lists, warning signals, and regatta scoring aligned with ILCA standards.',
        },
        {
          code: '04',
          title: '2000m & 1v1 / 3v3 / 5v5 Formats',
          tag: 'Official Competition Geometry',
          detail:
            'Dedicated workflows for 6-lane 2000 m rowing courses alongside solo, 3v3 half-court, and 5v5 basketball tournaments.',
        },
      ],
    },
    metrics: {
      eyebrow: 'Global Performance Leaderboard',
      title: 'Rowing, Basketball & Sailing Across Teams.',
      subtitle:
        'Compare athletes and cross-sport teams across 2000 m rowing power, basketball shooting precision, and ILCA sailing performance in one unified benchmark.',
      simulatedTag: 'Mock Benchmark Feed',
      syncingBadge: 'Synchronizing…',
      refreshButton: 'Refresh',
      refreshing: 'Fetching...',
      loadingText: 'Fetching global athlete metrics...',
      errorText: 'Unable to load ecosystem metrics feed.',
      retryButton: 'Retry Fetch',
      tabs: {
        all: 'All Sports',
        rowing: 'Rowing',
        basketball: 'Basketball',
        sailing: 'Sailing',
      },
      views: {
        athletes: 'Athletes',
        teams: 'Teams',
      },
      kpis: {
        sessions: 'Analyzed Sessions',
        avgPower: 'Avg Rowing Power',
        avgShotAccuracy: 'Avg Shot Accuracy',
        avgSailSpeed: 'Fleet Boat Speed',
        stability: 'Hull Stability',
      },
      charts: {
        allTrendTitle: 'Cross-Sport Competitive Index',
        allTrendSubtitle: '6-week progression across RowMotion, BasketMotion, and SailMotion',
        rowingTrendTitle: '2000m Output Power Trend (W)',
        rowingTrendSubtitle: 'Top quartile vs ecosystem baseline across 6 training weeks',
        basketballTrendTitle: 'Shot Accuracy Progression (%)',
        basketballTrendSubtitle: 'Top shooters vs academy baseline across 6 training weeks',
        sailingTrendTitle: 'ILCA Boat Speed Progression (kts)',
        sailingTrendSubtitle: 'Top fleet velocity vs ecosystem baseline across 6 regatta weeks',
        comparisonTitle: 'Top Ranked Comparison',
        comparisonTitleTeams: 'Team Score by Discipline',
        comparisonSubtitleRowing: 'Watts (W) per ranked sculler',
        comparisonSubtitleBasketball: 'Shot accuracy (%) & AI index per shooter',
        comparisonSubtitleSailing: 'Stability (%) & AI index per ILCA sailor',
        comparisonSubtitleAll: 'Normalized AI index across leading athletes',
        comparisonSubtitleTeams: 'Rowing, Basketball & Sailing average index per team',
        rowingIndexLabel: 'Rowing Index',
        basketballIndexLabel: 'Basketball Index',
        sailingIndexLabel: 'Sailing Index',
        consistencyLabel: 'Telemetry Sync',
        topPowerLabel: 'Top Fleet (W)',
        avgPowerLabel: 'Ecosystem Avg (W)',
        topAccuracyLabel: 'Top Shooters (%)',
        avgAccuracyLabel: 'Academy Avg (%)',
        topSpeedLabel: 'Top Fleet (kts)',
        avgSpeedLabel: 'Ecosystem Avg (kts)',
        aiScoreLabel: 'AI Index',
        stabilityLabel: 'Stability %',
      },
      table: {
        titleRowing: 'RowMotion 2000m Leaderboard',
        titleBasketball: 'BasketMotion Shooting Leaderboard',
        titleSailing: 'SailMotion ILCA Leaderboard',
        titleAll: 'Unified Athlete Leaderboard',
        titleTeams: 'Cross-Sport Team Standings',
        rankCol: 'Rank',
        athleteCol: 'Athlete',
        teamCol: 'Team',
        sportCol: 'Sport',
        classCol: 'Class / Role',
        primaryColRowing: '2000m Time',
        primaryColBasketball: 'Shot %',
        primaryColSailing: 'Regatta Pts',
        telemetryColRowing: 'Cadence · Power · Speed',
        telemetryColBasketball: 'Angle · Release · Consistency',
        telemetryColSailing: 'Speed · Angle · Stability',
        scoreCol: 'AI Index',
        deltaCol: 'Trend',
        compareCol: 'Compare',
        launchRowing: 'RowMotion AI',
        launchBasketball: 'BasketMotion AI',
        launchSailing: 'SailMotion AI',
        searchPlaceholder: 'Search athlete, team, or club…',
        allTeams: 'All Teams',
        exportCsv: 'Export CSV',
        resetFilters: 'Reset filters',
        emptyText: 'No athletes match the current search or filter selection.',
        compareHint: 'Select up to 3 athletes to compare side-by-side.',
      },
    },
    why: {
      eyebrow: 'Why MOTION AI',
      title: 'Built for the Sports Community.',
      subtitle:
        'Athletes, coaches, clubs, and race organizers share a need for dependable software that respects the nuance of real competition.',
      communityKicker: 'Community Focus',
      communityLine: 'Athletes · Coaches · Clubs · Race Organizers',
    },
    founder: {
      eyebrow: 'Founder & Creator',
      role: 'Founder & Developer of MOTION AI',
      bio1: 'Sports-tech developer combining sports experience, software development, artificial intelligence, and performance analysis to build purposeful digital tools for the athletic community.',
      bio2: 'MOTION AI was founded by Mouad Mouasseif with a clear goal: bridging the gap between complex athletic movement, everyday coaching film, and reliable race-day operations. Each of the five applications in the ecosystem is architected to turn raw observation into structured insight for athletes, coaches, and event organizers.',
      focusLabel: 'Focus',
      focusValue: 'Sports Science & AI',
      engineeringLabel: 'Engineering',
      engineeringValue: 'Full-Stack & Video Systems',
      sportsLabel: 'Sports Covered',
      sportsValue: 'Rowing · Basketball · Sailing',
      visitWebsite: 'Visit Founder Website',
      signatureLine: 'Founded & Developed by Mouad Mouasseif',
    },
    contact: {
      eyebrow: 'Contact',
      title: "LET'S MOVE FORWARD.",
      subtitle:
        'Whether you are an athlete, coach, club, or regatta organizer interested in the MOTION AI ecosystem, send a message using the form to connect with Mouad Mouasseif.',
      directTitle: 'Direct Inquiries',
      directBody:
        'Use the contact form to submit product inquiries, coaching feedback, or ecosystem collaboration requests.',
      founderSiteTitle: 'Founder & Developer Website',
      socialTitle: 'Social Channels (URL Placeholders)',
      socialNotes: {
        Instagram:
          'Official MOTION AI Instagram campaign channel — insert live profile URL before launch',
        LinkedIn:
          'Official MOTION AI & Mouad Mouasseif LinkedIn profile — insert live profile URL before launch',
        GitHub:
          'MOTION AI engineering & open repositories — insert live organization URL before launch',
      },
      formNameLabel: 'Name',
      formNamePlaceholder: 'Your full name',
      formEmailLabel: 'Email',
      formEmailPlaceholder: 'you@organization.com',
      formSubjectLabel: 'Subject',
      formSubjectPlaceholder:
        'Application inquiry, coaching feedback, or event partnership',
      formMessageLabel: 'Message',
      formMessagePlaceholder: 'Tell us about your sport, team, or regatta needs...',
      requiredNote: 'All fields are required.',
      submitButton: 'Send Message',
      errName: 'Please enter your name.',
      errEmailMissing: 'Please enter your email address.',
      errEmailInvalid: 'Please enter a valid email address.',
      errSubject: 'Please specify a subject.',
      errMessage: 'Please provide a message (at least 10 characters).',
      successTitle: 'Message Ready',
      successBodyBefore: 'Thank you,',
      successBodyMid: 'Your inquiry regarding',
      successBodyAfter:
        'has been validated. Connect a backend mail handler or Formspree endpoint in deployment to route submissions live.',
      sendAnother: 'Send Another Message',
    },
    telemetry: {
      title: 'AI Telemetry',
      simulatedTag: 'Simulated Stream',
      processingSpeed: 'Processing Speed',
      dataThroughput: 'Data Throughput',
      frameTimeSuffix: 'ms / frame',
      keypointsSuffix: 'nodes / s',
      throughputGraphLabel: 'Real-time stream load',
      pause: 'Pause telemetry simulation',
      resume: 'Resume telemetry simulation',
      collapse: 'Collapse telemetry widget',
      expand: 'Expand telemetry widget',
      streams: {
        rowing: { label: 'Rowing', detail: 'RowMotion Pose · 24-pt scull kinematics' },
        basketball: { label: 'Basketball', detail: 'BasketMotion Vision · 60Hz shot trajectory' },
        sailing: { label: 'Sailing', detail: 'SailMotion Aero · 48Hz heel & wind field' },
      },
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Clarity Across Every Application & Integration.',
      subtitle:
        'Answers on how the five MOTION AI platforms operate together, connect with real coaching workflows, and scale for clubs and regattas.',
      ctaLabel: 'Ask a Specific Question',
      filterAll: 'All Topics',
      categories: {
        ecosystem: 'Ecosystem',
        integration: 'Sport Integration',
        roadmap: 'Data & Roadmap',
      },
      items: [
        {
          id: '01',
          category: 'ecosystem',
          question: 'How do the five applications inside MOTION AI relate to each other?',
          answer:
            'MOTION AI is a unified sports-tech brand founded by Mouad Mouasseif with five purpose-built web applications. RowMotion AI, BasketMotion AI, and SailMotion AI focus on technique, video review, and athlete biomechanics, while RowMotion RACE and SailMotion RACE power regatta scheduling, timing workflows, and results publication. Each runs independently while sharing consistent engineering standards.',
        },
        {
          id: '02',
          category: 'integration',
          question: 'Can a rowing club or sailing squad combine the AI and RACE platforms?',
          answer:
            'Yes. Coaching teams routinely pair RowMotion AI or SailMotion AI during weekday training for video breakdown and technical progression, then rely on RowMotion RACE or SailMotion RACE on competition weekends to manage heat/fleet entries, official start sequences, finish timing, and standings.',
        },
        {
          id: '03',
          category: 'integration',
          question: 'What cameras or video sources are supported by RowMotion AI, BasketMotion AI, and SailMotion AI?',
          answer:
            'All three performance platforms are designed around accessible training footage—standard smartphones, coach-boat cameras, action cams, or court-side tripods. You do not need proprietary motion-capture hardware to clip sequences, inspect mechanics frame by frame, or organize coaching feedback.',
        },
        {
          id: '04',
          category: 'integration',
          question: 'How does BasketMotion AI integrate into daily basketball training and game review?',
          answer:
            'BasketMotion AI streamlines court film review for players, skill trainers, and academies. Coaches can organize scrimmages and shooting sessions into tagged possessions, inspect release posture and deceleration footwork frame by frame, and maintain structured longitudinal player development logs across the season.',
        },
        {
          id: '05',
          category: 'roadmap',
          question: 'Which capabilities are ready today versus currently in development or planned?',
          answer:
            'We maintain complete transparency across our Technology Ecosystem: core video-review workspaces, stroke/maneuver breakdowns, and regatta race-operations modules are active today, while automated AI pose-keypoint overlays, multi-station judge sync, and computer-vision tracking pipelines are clearly labeled as In Development or Planned.',
        },
        {
          id: '06',
          category: 'ecosystem',
          question: 'How can clubs, federations, or event organizers test the live platforms or collaborate?',
          answer:
            'Every application card on the homepage and in the 3D Lab includes a direct link to its live Vercel deployment. For federation pilots, custom regatta integrations, or coaching partnerships, reach out directly using the Contact form below or visit Mouad Mouasseif’s website.',
        },
      ],
    },
    devConsole: {
      title: 'MOTION AI // Dev Console',
      probeButton: 'Probe Endpoints',
      pause: 'Pause',
      resume: 'Resume',
      close: 'Close Dev Console',
      systemSection: 'System Runtime Metrics',
      renderFps: 'Render Rate',
      frameDelta: 'Frame Delta',
      jsHeap: 'JS Heap Used',
      domNodes: 'DOM Nodes',
      domReady: 'DOM Ready',
      profilerSection: 'Component Mount Timings',
      noProfilerData: 'No component commit samples recorded yet.',
      latencySection: 'Ecosystem Endpoint Latency',
      probeMode: 'Live HEAD Probe',
      statusLabels: {
        idle: 'Pending',
        probing: 'Probing...',
        reachable: 'Reachable',
        restricted: 'Blocked / Timeout',
      },
    },
    footer: {
      summary:
        'A unified sports technology ecosystem connecting sports science, artificial intelligence, biomechanics, and race management.',
      developedBy: 'Developed by Mouad Mouasseif',
      role: 'Founder & Developer of MOTION AI',
      quickLinksTitle: 'Quick Links',
      aboutFounderLink: 'About & Founder',
      applicationsTitle: 'Applications',
      copyrightPrefix: '©',
      rightsReserved: 'MOTION AI. All rights reserved.',
      foundedBy: 'Founded & Developed by',
    },
    detail: {
      backToEcosystem: 'Back to MOTION AI Ecosystem',
      launchPrefix: 'Launch',
      contactPrefix: 'Contact About',
      ecosystemLabel: 'MOTION AI Ecosystem',
      developedBy: 'Developed by Mouad Mouasseif',
      contextEyebrow: '01. Sport Context',
      challengeTitle: 'The Performance Challenge',
      approachEyebrow: '02. MOTION AI Approach',
      approachTitle: 'Structured Execution',
      capabilitiesEyebrow: 'Capabilities',
      capabilitiesTitle: 'Product Architecture & Roadmap',
      designedFor: 'Designed for',
      workflowEyebrow: 'Workflow',
      workflowTitlePrefix: 'How',
      workflowTitleSuffix: 'Fits Training & Competition',
      exploreOthers: 'Explore Other MOTION AI Applications',
      viewApp: 'View application',
      partOfEcosystem: 'Part of the MOTION AI ecosystem.',
      sandbox: {
        eyebrow: 'Interactive Sport Simulator',
        titlePrefix: 'Test',
        basket: {
          subtitle:
            'Switch match format (1v1 / 3v3 / 5v5) and tap any half-court zone to inspect Shot Chart Heatmap percentages and Personalized AI Coach cues.',
          formatLabel: 'Match Format',
          zonePrompt: 'Selected Court Zone',
          attempts: 'Attempts',
          accuracy: 'FG%',
          coachCue: 'Personalized AI Coach Cue',
          zones: [
            {
              id: 'left-corner',
              label: 'Left Corner 3',
              cue: 'Hold follow-through 0.3s longer on catch-and-shoot corner threes to lift release arc to 47°.',
            },
            {
              id: 'left-wing',
              label: 'Left Wing',
              cue: 'Square left shoulder off the dribble pull-up; balance base width at shoulder span.',
            },
            {
              id: 'top-key',
              label: 'Top of Key',
              cue: 'Strongest perimeter spot—use one-dribble hesitation into rhythm pull-up against closeouts.',
            },
            {
              id: 'paint',
              label: 'Restricted Paint',
              cue: 'Two-foot jump stop before contact increases contested finish conversion by +9%.',
            },
            {
              id: 'right-wing',
              label: 'Right Wing',
              cue: 'Tighten hip-to-elbow alignment during quick-release relocation shots.',
            },
          ],
        },
        rowAi: {
          subtitle:
            'Dial stroke cadence and drive power index to simulate Boat Speed, Power output, projected 2000m pace, and live AI coaching feedback.',
          cadenceSlider: 'Target Stroke Cadence',
          driveSlider: 'Drive Force Index',
          estPower: 'Stroke Power',
          estSpeed: 'Boat Speed',
          est2000m: 'Est. 2000m Split',
          coachCue: 'Personalized AI Coach',
          cueHigh: 'High-rate sprint profile—preserve clean blade catch without rushing slide recovery.',
          cueOptimal: 'Optimal race rhythm—legs drive first 60% of stroke with steady handle acceleration.',
          cueLow: 'Low-cadence technical base—focus on full posture suspension through finish.',
        },
        rowRace: {
          subtitle:
            'Trigger an automated 6-lane Boat & Lane Draw, run a simulated 2000m timing heat, and test Offline Field Mode (Firebase Realtime DB).',
          shuffleDraw: 'Run Lane Draw',
          startRace: 'Start 2000m Heat',
          resetRace: 'Reset Heat',
          offlineToggleOn: 'Offline Queue Active (No Wi-Fi)',
          offlineToggleOff: 'Live Wi-Fi Sync Active',
          queuedNote: 'Splits buffered locally in Firebase Realtime DB cache.',
          syncedNote: 'Timing stream synced directly to Firebase Realtime DB.',
          laneCol: 'Lane',
          crewCol: 'Crew / Boat',
          distanceCol: 'Progress (2000m)',
          elapsedCol: 'Elapsed / Split',
          finishStatus: 'Finished',
          racingStatus: 'On Course',
          readyStatus: 'At Pontoon',
        },
        sailAi: {
          subtitle:
            'Adjust true wind velocity and hull heel angle to preview ILCA sail trim geometry, MediaPipe hiking posture, and stability score.',
          windSlider: 'True Wind Speed',
          heelSlider: 'Hull Heel Angle',
          sailAngle: 'Optimal Sail Angle',
          boatSpeed: 'Boat Speed',
          stability: 'Hull Stability',
          coachCue: 'Personalized AI Coach',
          cueFlat: 'Sub-optimal heel—ease vang slightly and induce slight leeward roll for light-air flow.',
          cueBalanced: 'Ideal ILCA upwind balance—flat hull maximizes foil lift and VMG stability.',
          cueOverheeled: 'Excessive weather helm heel—increase hiking extension and ease mainsheet 4° in gusts.',
        },
        sailRace: {
          subtitle:
            'Generate an ILCA Draw & Boat List split and advance fleets across live World Sailing regatta marks.',
          runDraw: 'Shuffle Draw & Boat List',
          advanceLeg: 'Advance Race Phase',
          legLabels: ['Warning Signal (5m)', 'Windward Mark 1', 'Leeward Gate 2', 'Finish Line · Provisional'],
          boatCol: 'Sail # · Skipper',
          flightCol: 'Flight',
          markCol: 'Course Position',
          ptsCol: 'Pts',
        },
      },
      biomechanics: {
        eyebrow: 'D3 Biomechanics Analysis',
        title: 'Skeletal Keypoints & Joint Angle Geometry',
        subtitle:
          'Interactive D3-powered kinematic overlay mapping skeletal joints, live angular arcs, and continuous joint-angle curves across the athletic cycle.',
        d3Tag: 'D3.js Kinematic Engine',
        phaseLabel: 'Cycle Frame',
        playLabel: 'Play Cycle',
        pauseLabel: 'Pause',
        resetLabel: 'Reset 0%',
        skeletalTitle: 'Skeletal Vector & Angle Overlay',
        chartTitle: 'Joint Angle Progression Curve (°)',
        cycleAxisLabel: 'Movement Cycle (%)',
        angleAxisLabel: 'Joint Angle (°)',
        primaryJointLabel: {
          Rowing: 'Knee Flexion',
          Basketball: 'Shooting Elbow',
          Sailing: 'Hiking Hip Angle',
        },
        secondaryJointLabel: {
          Rowing: 'Trunk Opening',
          Basketball: 'Knee Load',
          Sailing: 'Sail Trim Angle',
        },
        tertiaryJointLabel: {
          Rowing: 'Oar Catch Arc',
          Basketball: 'Release Wrist',
          Sailing: 'Hull Heel Vector',
        },
        phaseSummary: {
          Rowing: ['Catch Compression', 'Leg Drive Acceleration', 'Finish & Extraction', 'Slide Recovery'],
          Basketball: ['Dip & Load Base', 'Vertical Drive Lift', 'Apex Shot Release', 'Follow-Through Hold'],
          Sailing: ['Close-Hauled Trim', 'Full Hiking Extension', 'Gust Feather Response', 'Roll-Tack Transition'],
        },
      },
      visionScan: {
        eyebrow: 'Real-Time AI Vision Scan',
        title: 'Simulated Video Feed & Live Telemetry Detection',
        subtitle:
          'Synthetic multi-frame camera stream running an active optical scan pass with bounding detection and real-time sport metrics.',
        liveTag: 'Mock Video Stream',
        pauseStream: 'Pause Scan',
        resumeStream: 'Resume Scan',
        modePose: 'Skeleton Overlay',
        modeVector: 'Trajectory Vector',
        confidenceLabel: 'Pose Confidence',
        fpsLabel: 'Stream Rate',
        frameLabel: 'Frame',
        scanningStatus: 'Scanning Motion Keypoints…',
        pausedStatus: 'Scan Paused',
        metrics: {
          Rowing: [
            { label: 'Stroke Rate', unit: 'spm' },
            { label: 'Drive Power', unit: 'W' },
            { label: 'Oar Catch Angle', unit: '°' },
          ],
          Basketball: [
            { label: 'Shot Angle', unit: '°' },
            { label: 'Release Velocity', unit: 'm/s' },
            { label: 'Apex Height', unit: 'm' },
          ],
          Sailing: [
            { label: 'Sail Angle', unit: '°' },
            { label: 'Boat Speed', unit: 'kts' },
            { label: 'Stability Index', unit: '%' },
          ],
        },
      },
    },
  },
  fr: {
    seo: {
      defaultTitle:
        'MOTION AI — Performance Sportive, Biomécanique & Gestion de Course',
      defaultDescription:
        'MOTION AI est un écosystème technologique sportif unifié fondé par Mouad Mouasseif : RowMotion AI, RowMotion RACE, BasketMotion AI, SailMotion AI et SailMotion RACE.',
      appTitleSuffix: 'MOTION AI — Développé par Mouad Mouasseif',
    },
    nav: {
      home: 'Accueil',
      ecosystem: 'Écosystème',
      applications: 'Applications',
      technology: 'Technologie',
      about: 'À propos',
      contact: 'Contact',
      cta: 'Explorer les apps',
      openMenu: 'Ouvrir le menu de navigation',
      closeMenu: 'Fermer le menu de navigation',
      languageLabel: 'Sélecteur de langue',
      searchLabel: 'Rechercher dans l’écosystème MOTION AI',
      searchPlaceholder: 'Rechercher apps ou tech...',
      searchClear: 'Effacer la recherche',
      searchEmpty: 'Aucune application ou fonctionnalité correspondante.',
      searchAppsGroup: 'Applications',
      searchTechGroup: 'Technologie & Lab 3D',
      perfSyncLabel: 'Activer Performance Sync sur les widgets et graphiques',
      perfSyncActive: 'Synchro ON',
      perfSyncIdle: 'Perf Sync',
    },
    hero: {
      eyebrow: 'ANALYZE. IMPROVE. WIN.',
      headlinePrefix: 'TRANSFORMEZ VOS DONNÉES EN',
      headlineAccent: 'PERFORMANCE.',
      subtitle:
        'Un écosystème. Cinq applications. Une vision : transformer les données sportives en indicateurs de performance concrets.',
      primaryCta: 'Explorer nos applications',
      secondaryCta: 'Découvrir MOTION AI',
      sportsRowing: 'Aviron',
      sportsBasketball: 'Basketball',
      sportsSailing: 'Voile',
      foundedBy: 'Fondé & Développé par Mouad Mouasseif',
      visualKicker: 'Architecture Sports-Tech Unifiée',
      visualTitle: "Conçu pour l'avenir du sport",
      visualCount: '05 Applications · 03 Sports',
    },
    about: {
      eyebrow: 'À propos de MOTION AI',
      title: 'Un écosystème unifié pour la performance et la compétition.',
      lead: 'MOTION AI relie la science du sport, l’intelligence artificielle et les technologies de la performance pour aider athlètes, entraîneurs et organisations à comprendre le mouvement et progresser.',
      body: 'Plutôt que de concevoir un outil généraliste, MOTION AI développe des solutions dédiées adaptées à la biomécanique, aux méthodes d’entraînement et aux réalités des compétitions d’aviron, de basketball et de voile.',
      pillar1Title: '01. Performance & Technique',
      pillar1Body:
        'RowMotion AI, BasketMotion AI et SailMotion AI se concentrent sur l’analyse vidéo, l’étude du mouvement et la progression technique structurée.',
      pillar2Title: '02. Compétition & Chronométrage',
      pillar2Body:
        'RowMotion RACE et SailMotion RACE apportent rigueur et fluidité à l’organisation des courses : séries, suivi sur l’eau et résultats officiels.',
      mapEyebrow: 'Architecture de l’écosystème',
      mapTitle: 'Une marque. Cinq outils sports-tech.',
      mapBody:
        'Chaque application MOTION AI fonctionne de manière autonome avec son identité visuelle et son flux métier propre, tout en s’appuyant sur un socle d’ingénierie commun en analyse vidéo, biomécanique et gestion de course.',
    },
    showcase: {
      eyebrow: 'Vitrine des Applications',
      title: 'Explorez les cinq plateformes en action.',
      subtitle:
        'Parcourez les aperçus de RowMotion, BasketMotion et SailMotion. Survolez ou sélectionnez une carte pour découvrir les fonctionnalités et lancer l’application.',
      pause: 'Mettre en pause le défilement',
      resume: 'Reprendre le défilement',
      prev: 'Aperçu précédent',
      next: 'Aperçu suivant',
      uiPreviewBadge: 'Aperçu UI',
      inspectDetails: 'Voir les détails',
      hideDetails: 'Masquer',
      hoverHint: 'Survolez la scène pour afficher les détails',
      close: 'Fermer',
      builtFor: 'Conçu pour',
      openLiveApp: 'Ouvrir l’application',
      exploreApp: 'Explorer l’application',
      syncingBadge: 'Synchronisation…',
      miniUi: {
        shotAnalysis: 'Shot Chart Heatmap',
        shotAccuracy: 'Réussite au tir',
        formatsLabel: '1v1 · 3v3 · 5v5',
        aiCoachActive: 'Coach IA personnalisé',
        cadenceLabel: 'Cadence',
        powerLabel: 'Puissance',
        speedLabel: 'Vitesse',
        sailAngleLabel: 'Angle voile',
        stabilityLabel: 'Stabilité',
        mediapipeLabel: 'MediaPipe CV · ILCA',
        courseMapLabel: 'Carte de Régate',
        windwardMark: 'Bouée au vent',
        leewardMark: 'Porte sous le vent',
        rulesBadge: 'Règles World Sailing & ILCA',
        drawBoatList: 'Tirage & liste des bateaux',
        lanes2000m: '2000 m · Chrono 6 couloirs',
        laneDrawLabel: 'Tirage couloirs',
        offlineSyncLabel: 'Sans Wi-Fi local · Firebase Realtime DB',
      },
    },
    studio3d: {
      eyebrow: 'Laboratoire 3D Interactif',
      title: 'Explorez MOTION AI en 3D Spatiale.',
      subtitle:
        'Faites pivoter nos scènes biomécaniques en temps réel entre le noyau MOTION AI et nos trois sports. Passez en Scan Filaire ou Keypoints Squelette pour inspecter les articulations.',
      orbitHint: 'Glisser pour pivoter · Molette pour zoomer · Toucher le modèle',
      controlsLabel: 'Contrôles 3D',
      hideControls: 'Masquer',
      showControls: 'Afficher',
      playMotion: 'Lecture',
      pauseMotion: 'Pause',
      autoOrbit: 'Rotation auto',
      resetView: 'Réinitialiser la vue',
      fallbackTitle: 'Aperçu 3D interactif indisponible',
      fallbackBody:
        'Le rendu WebGL est désactivé sur cet appareil. Les cinq applications MOTION AI restent accessibles ci-dessous.',
      cameras: {
        perspective: 'Perspective',
        top: 'Dessus',
        side: 'Profil',
      },
      finishes: {
        studio: 'Studio Cyber',
        wireframe: 'Scan Filaire',
        skeleton: 'Keypoints Squelette',
      },
      scenes: {
        core: {
          tab: 'Noyau MOTION',
          kicker: 'Logo Officiel · Orbite Multi-Domaines',
          title: 'Noyau MOTION AI',
          description:
            'Emblème 3D sculpté du logo M entouré en orbite du basketball, de la voile ILCA, de l’aviron, des colonnes de données et des nœuds d’analyse.',
        },
        rowing: {
          tab: 'Aviron 3D',
          kicker: 'RowMotion AI & RowMotion RACE',
          title: 'Cycle du Coup d’Aviron',
          description:
            'Skiff de compétition avec cycle complet des pelles, courbe de propulsion cyan et bouées de ligne d’arrivée.',
        },
        basketball: {
          tab: 'Basketball 3D',
          kicker: 'BasketMotion AI',
          title: 'Trajectoire de Tir',
          description:
            'Panier vitré et courbe parabolique du ballon suivie sur 16 repères de capture spatiale.',
        },
        sailing: {
          tab: 'Voile 3D',
          kicker: 'SailMotion AI & SailMotion RACE',
          title: 'Dériveur & Vecteurs Vent',
          description:
            'Dériveur planant, grand-voile et foc cambrés avec gîte dynamique, filets de vent et bouées de parcours.',
        },
      },
    },
    apps: {
      eyebrow: 'Les Cinq Applications',
      title: 'Des outils spécialisés pour trois disciplines.',
      subtitle:
        'Découvrez chaque application indépendante de l’écosystème MOTION AI, dédiée à l’analyse technique ou à la gestion de compétition.',
      filterAll: 'Toutes les applications',
      sportLabels: {
        Rowing: 'Aviron',
        Basketball: 'Basketball',
        Sailing: 'Voile',
      },
      keyCapabilities: 'Capacités clés',
      openApp: 'Ouvrir l’app',
      exploreApp: 'Explorer l’application',
      statusLabels: {
        'Core Focus': 'Cœur du produit',
        'In Development': 'En développement',
        Planned: 'Planifié',
      },
    },
    technology: {
      eyebrow: 'Écosystème Technologique',
      title: 'Conçu pour la clarté du geste et la précision en course.',
      subtitle:
        'MOTION AI réunit six disciplines techniques au sein de ses cinq applications. Les modules vidéo et de gestion de régate constituent notre socle actif, tandis que les couches IA et vision par ordinateur sont clairement identifiées selon leur avancement.',
      manifestoMain: 'SPORTS. TECHNOLOGY. INTELLIGENCE.',
      manifestoSub: 'AI for sport. Technology for performance.',
      scanToggleOn: 'Masquer Squelette',
      scanToggleOff: 'Aperçu Keypoints MediaPipe',
      scanTitle: 'Vecteurs de Posture MediaPipe',
      scanJointsLabel: '14 Points Articulaires · Angles Mesurés',
      legendCoreTitle: 'Cœur du produit :',
      legendCoreDesc: 'Flux applicatifs fondamentaux',
      legendDevTitle: 'En développement :',
      legendDevDesc: 'Ingénierie active',
      legendPlannedTitle: 'Planifié :',
      legendPlannedDesc: 'Évolution conceptuelle',
      stackEyebrow: 'Stack & Conformité Terrain',
      stackTitle: 'Des standards éprouvés pour l’entraînement et les régates.',
      stackItems: [
        {
          code: '01',
          title: 'MediaPipe Computer Vision',
          tag: 'SailMotion · RowMotion · BasketMotion',
          detail:
            'Détection articulaire côté client, vecteurs biomécaniques et mesure d’angle de voile directement depuis vos vidéos.',
        },
        {
          code: '02',
          title: 'Firebase Realtime DB (Sans Wi-Fi)',
          tag: 'RowMotion RACE · Mode Terrain',
          detail:
            'Continuité opérationnelle sur les bassins et pontons sans Wi-Fi local, avec synchronisation temps réel automatique.',
        },
        {
          code: '03',
          title: 'Règles World Sailing & ILCA',
          tag: 'SailMotion RACE · Conforme Flotte',
          detail:
            'Procédures de régate, Draw & Boat List, signaux de départ et classements conformes aux standards World Sailing et ILCA.',
        },
        {
          code: '04',
          title: 'Formats 2000m & 1v1 / 3v3 / 5v5',
          tag: 'Géométries Officielles',
          detail:
            'Chronométrage aviron 6 couloirs sur 2000 m et suivi complet des matchs et tournois basket 1v1, 3v3 et 5v5.',
        },
      ],
    },
    metrics: {
      eyebrow: 'Classement Global Athlètes',
      title: 'Aviron, Basketball & Voile par Équipe.',
      subtitle:
        'Comparez athlètes et équipes multi-disciplines sur la puissance 2000 m, la précision au tir et les performances de flotte ILCA.',
      simulatedTag: 'Flux de Référence Simulé',
      syncingBadge: 'Synchronisation…',
      refreshButton: 'Actualiser',
      refreshing: 'Chargement...',
      loadingText: 'Chargement des classements athlètes...',
      errorText: 'Impossible de charger les métriques de l’écosystème.',
      retryButton: 'Réessayer',
      tabs: {
        all: 'Tous sports',
        rowing: 'Aviron',
        basketball: 'Basketball',
        sailing: 'Voile',
      },
      views: {
        athletes: 'Athlètes',
        teams: 'Équipes',
      },
      kpis: {
        sessions: 'Séances Analysées',
        avgPower: 'Puissance Moy. Aviron',
        avgShotAccuracy: 'Précision Moy. Tir',
        avgSailSpeed: 'Vitesse Moy. Flotte',
        stability: 'Stabilité Coque',
      },
      charts: {
        allTrendTitle: 'Indice Compétitif Multi-Sports',
        allTrendSubtitle: 'Progression sur 6 semaines entre RowMotion, BasketMotion & SailMotion',
        rowingTrendTitle: 'Évolution Puissance 2000 m (W)',
        rowingTrendSubtitle: 'Top flotte vs moyenne écosystème sur 6 semaines',
        basketballTrendTitle: 'Progression Précision au Tir (%)',
        basketballTrendSubtitle: 'Meilleurs tireurs vs moyenne académie sur 6 semaines',
        sailingTrendTitle: 'Progression Vitesse ILCA (nds)',
        sailingTrendSubtitle: 'Vitesse de pointe flotte vs moyenne sur 6 semaines',
        comparisonTitle: 'Comparatif des Athlètes',
        comparisonTitleTeams: 'Score par Équipe & Discipline',
        comparisonSubtitleRowing: 'Watts (W) par rameur classé',
        comparisonSubtitleBasketball: 'Précision (%) & indice IA par tireur',
        comparisonSubtitleSailing: 'Stabilité (%) & indice IA par navigateur',
        comparisonSubtitleAll: 'Indice IA normalisé des meilleurs athlètes',
        comparisonSubtitleTeams: 'Moyenne aviron, basketball & voile par équipe',
        rowingIndexLabel: 'Indice Aviron',
        basketballIndexLabel: 'Indice Basket',
        sailingIndexLabel: 'Indice Voile',
        consistencyLabel: 'Synchro Télémétrie',
        topPowerLabel: 'Top Flotte (W)',
        avgPowerLabel: 'Moyenne (W)',
        topAccuracyLabel: 'Top Tireurs (%)',
        avgAccuracyLabel: 'Moyenne (%)',
        topSpeedLabel: 'Top Flotte (nds)',
        avgSpeedLabel: 'Moyenne (nds)',
        aiScoreLabel: 'Indice IA',
        stabilityLabel: 'Stabilité %',
      },
      table: {
        titleRowing: 'Classement RowMotion 2000 m',
        titleBasketball: 'Classement BasketMotion Tir',
        titleSailing: 'Classement SailMotion ILCA',
        titleAll: 'Classement Unifié Athlètes',
        titleTeams: 'Classement Équipes Multi-Sports',
        rankCol: 'Rang',
        athleteCol: 'Athlète',
        teamCol: 'Équipe',
        sportCol: 'Discipline',
        classCol: 'Catégorie / Poste',
        primaryColRowing: 'Temps 2000 m',
        primaryColBasketball: 'Tir %',
        primaryColSailing: 'Pts Régate',
        telemetryColRowing: 'Cadence · Puissance · Vitesse',
        telemetryColBasketball: 'Angle · Libération · Régularité',
        telemetryColSailing: 'Vitesse · Angle · Stabilité',
        scoreCol: 'Indice IA',
        deltaCol: 'Évolution',
        compareCol: 'Comparer',
        launchRowing: 'RowMotion AI',
        launchBasketball: 'BasketMotion AI',
        launchSailing: 'SailMotion AI',
        searchPlaceholder: 'Rechercher athlète, équipe ou club…',
        allTeams: 'Toutes équipes',
        exportCsv: 'Exporter CSV',
        resetFilters: 'Réinitialiser',
        emptyText: 'Aucun athlète ne correspond aux filtres actifs.',
        compareHint: 'Sélectionnez jusqu’à 3 athlètes à comparer côte à côte.',
      },
    },
    why: {
      eyebrow: 'Pourquoi MOTION AI',
      title: 'Pensé pour la communauté sportive.',
      subtitle:
        'Athlètes, entraîneurs, clubs et organisateurs ont besoin de logiciels fiables qui respectent les exigences réelles du terrain et de la compétition.',
      communityKicker: 'Communauté',
      communityLine: 'Athlètes · Entraîneurs · Clubs · Organisateurs',
    },
    founder: {
      eyebrow: 'Fondateur & Créateur',
      role: 'Fondateur & Développeur de MOTION AI',
      bio1: 'Développeur sports-tech alliant expérience sportive, ingénierie logicielle, intelligence artificielle et analyse de la performance pour concevoir des outils numériques utiles à la communauté sportive.',
      bio2: 'MOTION AI a été fondé par Mouad Mouasseif avec un objectif clair : relier la compréhension fine du geste sportif, l’analyse vidéo d’entraînement et la fiabilité opérationnelle des jours de compétition.',
      focusLabel: 'Domaine',
      focusValue: 'Science du sport & IA',
      engineeringLabel: 'Ingénierie',
      engineeringValue: 'Full-Stack & Systèmes Vidéo',
      sportsLabel: 'Disciplines',
      sportsValue: 'Aviron · Basketball · Voile',
      visitWebsite: 'Visiter le site du fondateur',
      signatureLine: 'Fondé & Développé par Mouad Mouasseif',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'ALLONS DE L’AVANT.',
      subtitle:
        'Athlète, entraîneur, club ou organisateur de régate intéressé par l’écosystème MOTION AI ? Envoyez un message via le formulaire pour contacter Mouad Mouasseif.',
      directTitle: 'Demandes directes',
      directBody:
        'Utilisez ce formulaire pour toute question produit, retour d’entraînement ou proposition de collaboration.',
      founderSiteTitle: 'Site du fondateur & développeur',
      socialTitle: 'Réseaux sociaux (emplacements URL)',
      socialNotes: {
        Instagram:
          'Compte officiel de la campagne MOTION AI sur Instagram — insérer l’URL du profil avant mise en ligne',
        LinkedIn:
          'Profil LinkedIn officiel de MOTION AI & Mouad Mouasseif — insérer l’URL du profil avant mise en ligne',
        GitHub:
          'Dépôts techniques MOTION AI — insérer l’URL de l’organisation avant mise en ligne',
      },
      formNameLabel: 'Nom',
      formNamePlaceholder: 'Votre nom complet',
      formEmailLabel: 'E-mail',
      formEmailPlaceholder: 'vous@organisation.com',
      formSubjectLabel: 'Objet',
      formSubjectPlaceholder:
        'Demande d’information, retour terrain ou partenariat',
      formMessageLabel: 'Message',
      formMessagePlaceholder:
        'Parlez-nous de votre sport, de votre équipe ou de votre régate...',
      requiredNote: 'Tous les champs sont obligatoires.',
      submitButton: 'Envoyer le message',
      errName: 'Veuillez saisir votre nom.',
      errEmailMissing: 'Veuillez saisir votre adresse e-mail.',
      errEmailInvalid: 'Veuillez saisir une adresse e-mail valide.',
      errSubject: 'Veuillez préciser un objet.',
      errMessage: 'Veuillez rédiger un message (au moins 10 caractères).',
      successTitle: 'Message prêt',
      successBodyBefore: 'Merci,',
      successBodyMid: 'Votre demande concernant',
      successBodyAfter:
        'a bien été validée. Connectez un service d’envoi d’e-mails côté serveur ou Formspree lors du déploiement pour la transmettre en direct.',
      sendAnother: 'Envoyer un autre message',
    },
    telemetry: {
      title: 'Télémétrie IA',
      simulatedTag: 'Flux simulé',
      processingSpeed: 'Vitesse d’analyse',
      dataThroughput: 'Débit de données',
      frameTimeSuffix: 'ms / image',
      keypointsSuffix: 'nœuds / s',
      throughputGraphLabel: 'Charge du flux en temps réel',
      pause: 'Mettre en pause la simulation',
      resume: 'Reprendre la simulation',
      collapse: 'Réduire le widget télémétrie',
      expand: 'Agrandir le widget télémétrie',
      streams: {
        rowing: { label: 'Aviron', detail: 'RowMotion Pose · Cinématique 24 pts' },
        basketball: { label: 'Basketball', detail: 'BasketMotion Vision · Trajectoire 60Hz' },
        sailing: { label: 'Voile', detail: 'SailMotion Aero · Gîte & vent 48Hz' },
      },
    },
    faq: {
      eyebrow: 'Questions Fréquentes',
      title: 'Réponses sur l’Écosystème & nos Intégrations.',
      subtitle:
        'Découvrez comment nos cinq plateformes fonctionnent ensemble, s’intègrent aux routines d’entraînement et accompagnent clubs et régates.',
      ctaLabel: 'Poser une question précise',
      filterAll: 'Tous les sujets',
      categories: {
        ecosystem: 'Écosystème',
        integration: 'Intégration Sportive',
        roadmap: 'Données & Feuille de route',
      },
      items: [
        {
          id: '01',
          category: 'ecosystem',
          question: 'Comment les cinq applications MOTION AI s’articulent-elles entre elles ?',
          answer:
            'MOTION AI est un écosystème sports-tech unifié fondé par Mouad Mouasseif regroupant cinq applications dédiées. RowMotion AI, BasketMotion AI et SailMotion AI ciblent l’analyse technique, la vidéo et la biomécanique, tandis que RowMotion RACE et SailMotion RACE pilotent l’organisation des régates, le chronométrage et la diffusion des résultats.',
        },
        {
          id: '02',
          category: 'integration',
          question: 'Un club d’aviron ou de voile peut-il combiner les versions AI et RACE ?',
          answer:
            'Oui. Les entraîneurs utilisent RowMotion AI ou SailMotion AI en séance pour décomposer les coups d’aviron ou les manœuvres à la voile, tandis que les organisateurs s’appuient sur RowMotion RACE ou SailMotion RACE le jour J pour gérer séries, départs, passages de ligne et classements officiels.',
        },
        {
          id: '03',
          category: 'integration',
          question: 'Quelles caméras ou sources vidéo sont compatibles avec les plateformes d’analyse ?',
          answer:
            'RowMotion AI, BasketMotion AI et SailMotion AI fonctionnent avec vos vidéos standards : smartphones, caméras depuis le semi-rigide coach, caméras embarquées ou trépieds en bord de terrain. Aucun capteur propriétaire coûteux n’est requis pour découper les séquences et analyser le geste image par image.',
        },
        {
          id: '04',
          category: 'integration',
          question: 'Comment BasketMotion AI s’intègre-t-il au suivi quotidien des joueurs et entraîneurs ?',
          answer:
            'BasketMotion AI structure la revue vidéo de séance et de match : classement rapide des possessions, étude de la mécanique de tir et des appuis image par image, et suivi longitudinal des axes de progression technique tout au long de la saison.',
        },
        {
          id: '05',
          category: 'roadmap',
          question: 'Quelles fonctionnalités sont déjà actives et lesquelles sont en développement ?',
          answer:
            'Notre feuille de route est totalement transparente : les flux d’analyse vidéo, le découpage technique et la gestion de courses forment le socle actif aujourd’hui, tandis que la superposition automatique de squelette par IA, la vision par ordinateur et la synchronisation multi-postes sont clairement indiquées comme En développement ou Planifiées.',
        },
        {
          id: '06',
          category: 'ecosystem',
          question: 'Comment un club, une fédération ou un organisateur peut-il tester ou collaborer ?',
          answer:
            'Chaque application dispose d’un lien direct vers sa version en ligne sur Vercel. Pour déployer un pilote en club, organiser une régate ou discuter d’une intégration spécifique, utilisez le formulaire de contact ci-dessous ou visitez le site de Mouad Mouasseif.',
        },
      ],
    },
    devConsole: {
      title: 'MOTION AI // Console Dev',
      probeButton: 'Tester les URL',
      pause: 'Pause',
      resume: 'Reprendre',
      close: 'Fermer la console développeur',
      systemSection: 'Métriques Système Temps Réel',
      renderFps: 'Cadence Rendu',
      frameDelta: 'Delta Image',
      jsHeap: 'Mémoire JS',
      domNodes: 'Nœuds DOM',
      domReady: 'DOM Prêt',
      profilerSection: 'Temps de Montage Composants',
      noProfilerData: 'Aucune mesure enregistrée pour le moment.',
      latencySection: 'Latence des Applications',
      probeMode: 'Sonde HEAD Directe',
      statusLabels: {
        idle: 'En attente',
        probing: 'Test...',
        reachable: 'Accessible',
        restricted: 'Bloqué / Expiration',
      },
    },
    footer: {
      summary:
        'Un écosystème technologique sportif unifié reliant science du sport, intelligence artificielle, biomécanique et gestion de compétition.',
      developedBy: 'Développé par Mouad Mouasseif',
      role: 'Fondateur & Développeur de MOTION AI',
      quickLinksTitle: 'Liens rapides',
      aboutFounderLink: 'À propos & Fondateur',
      applicationsTitle: 'Applications',
      copyrightPrefix: '©',
      rightsReserved: 'MOTION AI. Tous droits réservés.',
      foundedBy: 'Fondé & Développé par',
    },
    detail: {
      backToEcosystem: "Retour à l'écosystème MOTION AI",
      launchPrefix: 'Lancer',
      contactPrefix: 'Contacter à propos de',
      ecosystemLabel: 'Écosystème MOTION AI',
      developedBy: 'Développé par Mouad Mouasseif',
      contextEyebrow: '01. Contexte sportif',
      challengeTitle: 'Le défi de performance',
      approachEyebrow: '02. Approche MOTION AI',
      approachTitle: 'Exécution structurée',
      capabilitiesEyebrow: 'Capacités',
      capabilitiesTitle: 'Architecture produit & feuille de route',
      designedFor: 'Conçu pour',
      workflowEyebrow: 'Flux de travail',
      workflowTitlePrefix: 'Comment',
      workflowTitleSuffix: 's’intègre à l’entraînement et à la compétition',
      exploreOthers: 'Découvrir les autres applications MOTION AI',
      viewApp: 'Voir l’application',
      partOfEcosystem: "Membre de l'écosystème MOTION AI.",
      sandbox: {
        eyebrow: 'Simulateur Sportif Interactif',
        titlePrefix: 'Tester',
        basket: {
          subtitle:
            'Changez de format (1v1 / 3v3 / 5v5) et cliquez sur une zone du demi-terrain pour inspecter la Shot Chart Heatmap et le conseil du Coach IA personnalisé.',
          formatLabel: 'Format de match',
          zonePrompt: 'Zone sélectionnée',
          attempts: 'Tirs tentés',
          accuracy: 'Réussite',
          coachCue: 'Conseil Coach IA personnalisé',
          zones: [
            {
              id: 'left-corner',
              label: 'Corner Gauche (3 pts)',
              cue: 'Maintenez le fouetté du poignet 0,3 s de plus sur les tirs en catch-and-shoot pour viser un angle d’entrée à 47°.',
            },
            {
              id: 'left-wing',
              label: 'Aile Gauche',
              cue: 'Réalignez l’épaule gauche après dribble et gardez des appuis largeur d’épaules.',
            },
            {
              id: 'top-key',
              label: 'Sommet de la Raquette',
              cue: 'Zone extérieure la plus rentable : utilisez une feinte sur closeout avant de déclencher.',
            },
            {
              id: 'paint',
              label: 'Raquette / Peinture',
              cue: 'Un arrêt simultané à deux pieds avant contact augmente la finition de +9 %.',
            },
            {
              id: 'right-wing',
              label: 'Aile Droite',
              cue: 'Synchronisez hanche et coude lors des déplacements sans ballon vers le tir rapide.',
            },
          ],
        },
        rowAi: {
          subtitle:
            'Réglez la cadence et l’indice de puissance pour simuler vitesse bateau, watts, temps projeté sur 2000 m et retour du Coach IA.',
          cadenceSlider: 'Cadence cible',
          driveSlider: 'Indice de propulsion',
          estPower: 'Puissance coup',
          estSpeed: 'Vitesse bateau',
          est2000m: 'Projection 2000 m',
          coachCue: 'Coach IA personnalisé',
          cueHigh: 'Allure haute compétition — verrouillez l’attaque de pelle sans précipiter le retour.',
          cueOptimal: 'Rythme de course idéal — 60 % de poussée jambes en début de phase motrice.',
          cueLow: 'Base technique basse cadence — maintenez la suspension dorsale jusqu’au dégagé.',
        },
        rowRace: {
          subtitle:
            'Lancez un tirage au sort 6 couloirs, simulez une course de 2000 m et testez le mode sans Wi-Fi local (Firebase Realtime DB).',
          shuffleDraw: 'Tirage des couloirs',
          startRace: 'Lancer le 2000 m',
          resetRace: 'Réinitialiser',
          offlineToggleOn: 'Mode hors-ligne actif (Sans Wi-Fi)',
          offlineToggleOff: 'Synchronisation Wi-Fi directe',
          queuedNote: 'Temps mis en file locale dans le cache Firebase Realtime DB.',
          syncedNote: 'Flux de chronométrage synchronisé en direct via Firebase Realtime DB.',
          laneCol: 'Couloir',
          crewCol: 'Équipage / Bateau',
          distanceCol: 'Progression (2000m)',
          elapsedCol: 'Chrono / Écart',
          finishStatus: 'Arrivé',
          racingStatus: 'En course',
          readyStatus: 'Au ponton',
        },
        sailAi: {
          subtitle:
            'Ajustez la force du vent et la gîte pour visualiser le réglage de voile ILCA, la posture de rappel MediaPipe et l’indice de stabilité.',
          windSlider: 'Vent réel',
          heelSlider: 'Angle de gîte',
          sailAngle: 'Angle de voile optimal',
          boatSpeed: 'Vitesse bateau',
          stability: 'Stabilité coque',
          coachCue: 'Coach IA personnalisé',
          cueFlat: 'Sous-gîté dans le petit temps — relâchez légèrement le hale-bas pour garder l’écoulement.',
          cueBalanced: 'Assiette ILCA optimale — la coque à plat maximise la portance et le cap au près.',
          cueOverheeled: 'Gîte excessive — augmentez l’extension au rappel et choquez l’écoute de 4° dans la risée.',
        },
        sailRace: {
          subtitle:
            'Générez le Draw & Boat List ILCA et faites progresser la flotte entre les bouées selon les règles World Sailing.',
          runDraw: 'Tirage Draw & Boat List',
          advanceLeg: 'Étape de régate suivante',
          legLabels: ['Signal d’avertissement (5m)', 'Bouée au vent 1', 'Porte sous le vent 2', 'Ligne d’arrivée · Provisoire'],
          boatCol: 'N° Voile · Coureur',
          flightCol: 'Groupe',
          markCol: 'Position parcours',
          ptsCol: 'Pts',
        },
      },
      biomechanics: {
        eyebrow: 'Analyse Biomécanique D3',
        title: 'Points Squelette & Calcul d’Angles Articulaires',
        subtitle:
          'Visualisation D3 dynamique combinant squelette articulaire, arcs angulaires calculés en temps réel et courbes cinématiques sur le cycle du geste.',
        d3Tag: 'Moteur Cinématique D3.js',
        phaseLabel: 'Phase du cycle',
        playLabel: 'Lire le cycle',
        pauseLabel: 'Pause',
        resetLabel: 'Réinit. 0 %',
        skeletalTitle: 'Superposition Squelette & Angles',
        chartTitle: 'Courbe des Angles Articulaires (°)',
        cycleAxisLabel: 'Cycle du Mouvement (%)',
        angleAxisLabel: 'Angle Articulaire (°)',
        primaryJointLabel: {
          Rowing: 'Flexion Genou',
          Basketball: 'Coude de Tir',
          Sailing: 'Angle de Rappel',
        },
        secondaryJointLabel: {
          Rowing: 'Ouverture Buste',
          Basketball: 'Charge Genou',
          Sailing: 'Angle de Voile',
        },
        tertiaryJointLabel: {
          Rowing: 'Arc d’Attaque',
          Basketball: 'Poignet au Lâcher',
          Sailing: 'Vecteur de Gîte',
        },
        phaseSummary: {
          Rowing: ['Compression à l’attaque', 'Poussée jambes maximale', 'Dégagé & extraction', 'Retour sur coulisse'],
          Basketball: ['Armé & appuis bas', 'Extension verticale', 'Point haut & lâcher', 'Maintien du fouetté'],
          Sailing: ['Réglage au près', 'Rappel pleine extension', 'Réponse dans la risée', 'Transition virement'],
        },
      },
      visionScan: {
        eyebrow: 'AI Vision Scan Temps Réel',
        title: 'Flux Vidéo Simulé & Détection Temps Réel',
        subtitle:
          'Flux vidéo synthétique temps réel doté d’un balayage optique actif et de l’extraction instantanée des métriques sportives.',
        liveTag: 'Flux Vidéo Simulé',
        pauseStream: 'Pause Scan',
        resumeStream: 'Reprendre',
        modePose: 'Squelette IA',
        modeVector: 'Vecteur Trajectoire',
        confidenceLabel: 'Confiance Posture',
        fpsLabel: 'Cadence Flux',
        frameLabel: 'Image',
        scanningStatus: 'Analyse des points clés…',
        pausedStatus: 'Scan en pause',
        metrics: {
          Rowing: [
            { label: 'Cadence Coups', unit: 'cpm' },
            { label: 'Puissance Motrice', unit: 'W' },
            { label: 'Angle d’Attaque', unit: '°' },
          ],
          Basketball: [
            { label: 'Angle de Tir', unit: '°' },
            { label: 'Vitesse Lâcher', unit: 'm/s' },
            { label: 'Hauteur Sommet', unit: 'm' },
          ],
          Sailing: [
            { label: 'Angle de Voile', unit: '°' },
            { label: 'Vitesse Bateau', unit: 'nds' },
            { label: 'Indice Stabilité', unit: '%' },
          ],
        },
      },
    },
  },
};

const FR_APPLICATIONS_OVERRIDES: Record<
  string,
  Partial<MotionApplication>
> = {
  'rowmotion-ai': {
    shortTagline: 'ANALYZE. IMPROVE. ROW.',
    discipline: 'Biomécanique & Analyse de Performance',
    categoryLabel: 'Aviron · Biomécanique & Analyse de Performance',
    releaseStage: 'Application active de l’écosystème',
    summary:
      'Une application d’analyse biomécanique dédiée à l’aviron réunissant analyse technique & posture, indicateurs Cadence / Puissance / Vitesse et Coach IA personnalisé pour rameurs et clubs.',
    overview:
      'La vitesse d’un bateau repose sur la répétabilité du geste sur des milliers de coups. RowMotion AI associe revue vidéo du cycle d’aviron, squelette postural, données de performance (Cadence spm, Puissance W, Vitesse km/h) et Coach IA personnalisé pour les rameurs et clubs.',
    audience: ['Rameurs (skiff & équipage)', 'Entraîneurs d’aviron', 'Courses & Clubs'],
    problemStatement:
      'Sur l’eau, l’observation depuis le bateau suiveur reste fugace, rendant difficile l’alignement postural image par image et la corrélation cadence-puissance.',
    solutionApproach:
      'RowMotion AI structure la revue vidéo autour du cycle du coup d’aviron en combinant repères squelette, indicateurs Cadence / Puissance / Vitesse et conseils du Coach IA personnalisé.',
    capabilities: [
      {
        title: 'Analyse technique & posture',
        description:
          'Segmenter attaque, propulsion, dégagé et retour avec repères posturaux et symétrie du geste.',
        status: 'Core Focus',
      },
      {
        title: 'Données de performance (Cadence · Puissance · Vitesse)',
        description:
          'Suivre la cadence (spm), la puissance (W), la vitesse (km/h) et la constance technique séance après séance.',
        status: 'Core Focus',
      },
      {
        title: 'Coach IA personnalisé',
        description:
          'Recommandations adaptatives traduisant vos observations biomécaniques en axes de travail concrets.',
        status: 'In Development',
      },
      {
        title: 'Courses & Clubs',
        description:
          'Espaces partagés pour équipages, comparaisons vidéo et suivi longitudinal au sein des clubs.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Capturer la séance',
        detail: 'Filmez sur l’eau ou sur ergomètre sous différents angles d’entraînement.',
      },
      {
        step: '02',
        title: 'Analyser posture & données',
        detail: 'Examinez chaque phase avec les métriques Cadence, Puissance, Vitesse et repères squelette.',
      },
      {
        step: '03',
        title: 'Appliquer le Coach IA',
        detail: 'Partagez des retours visuels ciblés entre coach et équipage avant la sortie suivante.',
      },
    ],
  },
  'rowmotion-race': {
    shortTagline: 'PRECISION TIMING. FAIR COMPETITION.',
    discipline: 'Gestion de Régates',
    categoryLabel: 'Aviron · Gestion de Régates',
    releaseStage: 'Application active de l’écosystème',
    summary:
      'Une plateforme de gestion de compétitions d’aviron conçue pour le chronométrage et les résultats en temps réel (2000 m), le tirage au sort des bateaux / couloirs et le mode terrain sans Wi-Fi local (Firebase Realtime DB).',
    overview:
      'Organiser une régate de 2000 m exige une coordination sans faille entre juges de départ, arbitres de ligne et tour d’arrivée — même sur des bassins dépourvus de Wi-Fi local. RowMotion RACE unifie tirage au sort des couloirs, chronométrage 6 lignes en temps réel et synchronisation Firebase Realtime DB.',
    audience: ['Organisateurs de régates', 'Arbitres & chronométreurs', 'Fédérations & clubs'],
    problemStatement:
      'Les tableurs dispersés, tirages manuels et coupures réseau au bord du bassin freinent l’organisation des courses multi-séries sur 2000 m.',
    solutionApproach:
      'RowMotion RACE centralise programme des courses, tirage au sort des bateaux/couloirs, chronométrage 2000 m et mode sans Wi-Fi local via Firebase Realtime DB.',
    capabilities: [
      {
        title: 'Chronométrage & résultats en temps réel (2000 m)',
        description:
          'Suivi des 6 couloirs du départ à l’arrivée sur 2000 m avec calcul instantané des écarts et classements.',
        status: 'Core Focus',
      },
      {
        title: 'Tirage au sort des bateaux / couloirs',
        description:
          'Attribution structurée et équitable des lignes pour séries, repêchages et finales.',
        status: 'Core Focus',
      },
      {
        title: 'Sans Wi-Fi local (Firebase Realtime DB)',
        description:
          'Mode terrain conçu pour fonctionner au bord de l’eau sans Wi-Fi local et synchroniser les temps via Firebase Realtime DB.',
        status: 'In Development',
      },
      {
        title: 'Gestion complète des courses',
        description:
          'Coordination en temps réel entre ponton de départ, arbitres sur l’eau et tour d’arrivée.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Lancer le tirage des couloirs',
        detail: 'Configurez les catégories, effectuez le tirage au sort des 6 couloirs et publiez les séries.',
      },
      {
        step: '02',
        title: 'Chronométrer les 2000 m sur terrain',
        detail: 'Enregistrez départs et arrivées même sans Wi-Fi local grâce à Firebase Realtime DB.',
      },
      {
        step: '03',
        title: 'Publier les classements',
        detail: 'Diffusez immédiatement les temps vérifiés et tableaux de progression.',
      },
    ],
  },
  'basketmotion-ai': {
    shortTagline: 'ANALYZE. IMPROVE. DOMINATE.',
    discipline: 'Analyse de Performance par IA',
    categoryLabel: 'Basketball · Analyse de Performance par IA',
    releaseStage: 'Mobile · En ligne & Hors ligne',
    availabilityLabel: 'Mobile · En ligne & Hors ligne',
    availabilityDetail:
      'Maintenant disponible sur mobile et en ligne, avec mode hors ligne intégré pour les terrains sans Wi-Fi.',
    summary:
      'Maintenant disponible sur mobile, en ligne et hors ligne : une plateforme IA pour le basketball combinant analyse des mouvements & stats, Shot Chart Heatmap interactive, Coach IA personnalisé et formats 1v1 / 3v3 / 5v5 (équipes & tournois).',
    overview:
      'La progression au basketball repose sur la précision du tir et la lecture du jeu quel que soit le format, même dans un gymnase sans connexion. Désormais disponible en application mobile, en ligne et en mode hors ligne, BasketMotion AI accompagne joueurs, coachs et organisateurs sur les matchs 1v1, 3v3 et 5v5 avec Shot Chart Heatmap, suivi vidéo de tir, statistiques de mouvement et Coach IA personnalisé.',
    audience: ['Joueurs de basketball', 'Entraîneurs & préparateurs', 'Tournois 1v1 / 3v3 / 5v5 & clubs'],
    problemStatement:
      'Les vidéos brutes et feuilles de match classiques ne montrent ni les zones d’adresse réelles ni la mécanique du geste en 1v1, 3v3 ou 5v5—particulièrement sur les terrains sans réseau.',
    solutionApproach:
      'BasketMotion AI combine suivi terrain hors ligne, vidéo & shot tracking sur Shot Chart Heatmap, gestion multi-formats 1v1 / 3v3 / 5v5 et recommandations du Coach IA personnalisé.',
    capabilities: [
      {
        title: 'Vidéo & Shot Tracking (Shot Chart Heatmap)',
        description:
          'Carte thermique demi-terrain visualisant zones de réussite, pourcentages aux tirs et trajectoires.',
        status: 'Core Focus',
      },
      {
        title: 'Matchs 1v1 / 3v3 / 5v5 — Équipes & Tournois',
        description:
          'Suivi des rencontres, feuilles de stats et tableaux adaptés au 1v1, au 3v3 et au 5v5.',
        status: 'Core Focus',
      },
      {
        title: 'Mode Hors Ligne Terrain',
        description:
          'Saisissez vos matchs, suivez vos tirs et utilisez vos séances sans Wi-Fi ni data mobile.',
        status: 'Core Focus',
      },
      {
        title: 'Analyse des mouvements & Coach IA',
        description:
          'Examiner le placement, les décélérations et la posture de tir image par image avec retours intelligents.',
        status: 'In Development',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Lancer en ligne ou hors ligne',
        detail: 'Ouvrez BasketMotion AI sur mobile ou web et enregistrez vos séances 1v1, 3v3 ou 5v5 même sans connexion.',
      },
      {
        step: '02',
        title: 'Inspecter la Shot Heatmap',
        detail: 'Analysez les zones de tir, la mécanique de lâcher et les stats de jeu.',
      },
      {
        step: '03',
        title: 'Progresser avec le Coach IA',
        detail: 'Appliquez les ateliers du Coach IA personnalisé pour dominer sur le terrain.',
      },
    ],
  },
  'sailmotion-ai': {
    shortTagline: 'ANALYZE. ADAPT. SAIL.',
    discipline: 'Biomécanique & Analyse de Performance',
    categoryLabel: 'Voile · Biomécanique & Analyse de Performance',
    releaseStage: 'Application active de l’écosystème',
    summary:
      'Une solution d’analyse technique pour la voile intégrant IA & Computer Vision (MediaPipe), support classe ILCA (angle de voile, vitesse en nœuds, stabilité) et Coach IA de progression personnalisée.',
    overview:
      'En ILCA et dériveur léger, la posture du navigateur, l’angle de voile et l’équilibre de la coque forment un système unique. SailMotion AI associe revue vidéo et Computer Vision MediaPipe pour mesurer angle de voile (°), vitesse (nds) et stabilité (%) et nourrir une progression personnalisée.',
    audience: ['Navigateurs ILCA & dériveur', 'Entraîneurs de voile', 'Équipes nationales & clubs'],
    problemStatement:
      'Sur l’eau, les manœuvres s’enchaînent rapidement dans les risées, rendant difficile la mesure de l’angle de voile et du placement corporel.',
    solutionApproach:
      'SailMotion AI combine détection squelette MediaPipe, indicateurs ILCA (angle voile, vitesse nds, stabilité %) et Coach IA personnalisé.',
    capabilities: [
      {
        title: 'IA & Computer Vision (MediaPipe)',
        description:
          'Suivi articulaire et géométrique par MediaPipe mesurant posture de rappel, angle de voile (°) et stabilité (%).',
        status: 'Core Focus',
      },
      {
        title: 'Stratégie & Conditions ILCA',
        description:
          'Étudier les bords de près, virements bascule, empannages et réglages adaptés à la jauge ILCA.',
        status: 'Core Focus',
      },
      {
        title: 'Analyse vidéo & technique',
        description:
          'Lecture image par image des transferts d’appuis et du réglage de gréement face à la vitesse en nœuds.',
        status: 'In Development',
      },
      {
        title: 'Coach IA & progression personnalisée',
        description:
          'Recommandations adaptées aux conditions de vent et à la régularité de chaque navigateur.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Filmer vos bords en ILCA',
        detail: 'Capturez vos entraînements au près et au portant depuis le semi-rigide ou à bord.',
      },
      {
        step: '02',
        title: 'Lancer l’analyse MediaPipe',
        detail: 'Visualisez squelette, angle de voile, vitesse (nds) et indice de stabilité.',
      },
      {
        step: '03',
        title: 'Adapter & progresser',
        detail: 'Appliquez les conseils de progression personnalisée selon les conditions du plan d’eau.',
      },
    ],
  },
  'sailmotion-race': {
    shortTagline: 'RACE MANAGEMENT. LIVE RESULTS. FAIR PLAY.',
    discipline: 'Gestion de Régates',
    categoryLabel: 'Voile · Gestion de Régates',
    releaseStage: 'Application active de l’écosystème',
    summary:
      'Une plateforme de gestion des régates conforme aux règles World Sailing & ILCA : Draw & Boat List, carte de parcours avec bouées, chronométrage et Live Results.',
    overview:
      'Gérer une régate ILCA ou multi-flottes impose rigueur réglementaire World Sailing & ILCA, gestion du Draw & Boat List, suivi du parcours autour des bouées et publication rapide des Live Results.',
    audience: ['Yacht clubs & comités de course', 'Présidents de comité', 'Coureurs ILCA & flottes'],
    problemStatement:
      'Les tableaux d’affichage papier et tirages manuels ralentissent le suivi des flottes et la diffusion des résultats entre manches.',
    solutionApproach:
      'SailMotion RACE réunit conformité World Sailing & ILCA, Draw & Boat List, carte de parcours tactique et Live Results en direct.',
    capabilities: [
      {
        title: 'Règles World Sailing & ILCA',
        description:
          'Logique de course et procédures de régate alignées sur les règlements World Sailing et la classe ILCA.',
        status: 'Core Focus',
      },
      {
        title: 'Draw & Boat List',
        description:
          'Gestion des séries, numéros de voile, répartition des flottes et liste officielle des bateaux engagés.',
        status: 'Core Focus',
      },
      {
        title: 'Chronométrage & Live Results',
        description:
          'Enregistrement des départs, passages de bouées et ordres d’arrivée avec classements en direct.',
        status: 'In Development',
      },
      {
        title: 'Gestion des régates & carte de parcours',
        description:
          'Visualisation des bouées au vent/sous le vent et de la progression des flottes sur l’eau.',
        status: 'Planned',
      },
    ],
    workflowSteps: [
      {
        step: '01',
        title: 'Publier Draw & Boat List',
        detail: 'Organisez les flottes ILCA et listes d’inscrits selon les règles World Sailing.',
      },
      {
        step: '02',
        title: 'Piloter départs & parcours',
        detail: 'Suivez les signaux de départ, contournements de bouées et arrivées sur l’eau.',
      },
      {
        step: '03',
        title: 'Diffuser les Live Results',
        detail: 'Partagez des classements par manche et généraux transparents en temps réel.',
      },
    ],
  },
};

const FR_TECH_OVERRIDES: Record<string, Partial<TechPillar>> = {
  '01': {
    title: 'Intelligence Artificielle',
    summary:
      'Modèles d’apprentissage appliqués conçus pour faire émerger les schémas de mouvement pertinents et réduire le temps de tri vidéo.',
    focusAreas: [
      'Reconnaissance de séquences sur vidéo d’entraînement',
      'Synthèses structurées pour l’entraîneur',
      'Retours techniques adaptatifs',
    ],
  },
  '02': {
    title: 'Vision par Ordinateur',
    summary:
      'Pipelines de détection visuelle destinés à identifier athlètes, matériel et repères terrain directement à partir de vidéos standards.',
    focusAreas: [
      'Estimation de posture et d’angles articulaires',
      'Suivi de pelle, ballon et coque',
      'Calibration spatiale du terrain ou du plan d’eau',
    ],
  },
  '03': {
    title: 'Analyse Vidéo',
    summary:
      'Flux vidéo précis à l’image près conçus autour des habitudes réelles de coaching : comparaison côte à côte, découpage et annotations.',
    focusAreas: [
      'Lecture image par image',
      'Organisation des séquences par phases',
      'Notes visuelles coach-athlète',
    ],
  },
  '04': {
    title: 'Biomécanique',
    summary:
      'Cadres d’analyse propres à chaque sport traduisant posture, synchronisation et application des forces en repères techniques clairs.',
    focusAreas: [
      'Séquençage du coup d’aviron et des manœuvres',
      'Symétrie et alignement postural',
      'Efficacité du geste et prévention',
    ],
  },
  '05': {
    title: 'Données de Performance',
    summary:
      'Indicateurs de séance unifiés reliant les observations vidéo qualitatives aux repères de régularité au fil des cycles.',
    focusAreas: [
      'Suivi longitudinal de progression',
      'Comparaison entre séances',
      'Rapports épurés et lisibles',
    ],
  },
  '06': {
    title: 'Gestion de Course',
    summary:
      'Infrastructure logicielle dédiée à l’organisation des régates, au chronométrage officiel et à la diffusion des résultats.',
    focusAreas: [
      'Logique de séries et progressions',
      'Workflows d’arrivée et chronométrage',
      'Publication accessible des classements',
    ],
  },
};

const FR_VALUES_OVERRIDES: Record<string, Partial<BrandValue>> = {
  '01': {
    title: 'Innovation centrée sur le sport',
    description:
      'Chaque interface naît des usages réels du terrain : conçue pour la façon dont rameurs, basketteurs, navigateurs et officiels s’entraînent et concourent.',
  },
  '02': {
    title: 'Décisions éclairées par la donnée',
    description:
      'Une donnée n’a de valeur que si elle éclaire l’action. Nous privilégions des signaux techniques lisibles plutôt que des tableaux surchargés.',
  },
  '03': {
    title: 'Écosystème multi-sports',
    description:
      'Cinq applications spécialisées réunies sous une architecture cohérente partageant nos briques vidéo, biomécaniques et événementielles.',
  },
  '04': {
    title: 'Outils pour athlètes & entraîneurs',
    description:
      'Pensés pour renforcer le dialogue entre l’exécution de l’athlète et l’expertise de l’entraîneur — sans jamais remplacer le regard humain.',
  },
  '05': {
    title: 'Amélioration continue',
    description:
      'La performance se construit par itérations. Nos outils évoluent en permanence au contact des retours d’entraînement et de régate.',
  },
};

export const PREVIEW_MODULES_I18N: Record<
  Language,
  Record<string, PreviewModuleCopy>
> = {
  en: {
    'rowmotion-ai': {
      workspaceLabel: 'Stroke Biomechanics & AI Coach',
      toolbarTabs: ['Posture', 'Cadence', 'Power', 'Speed'],
      rows: [
        { label: 'Cadence · Power · Speed', context: 'Lateral stroke review', tag: 'Phase 01' },
        { label: 'Leg-to-Trunk Sequencing', context: 'Posture & spine alignment', tag: 'Phase 02' },
        { label: 'Personalized AI Coach', context: 'Technical stroke cues', tag: 'AI Coach' },
      ],
      timelineLabel: '2000m Cycle · Stroke Telemetry',
    },
    'rowmotion-race': {
      workspaceLabel: '2000m Regatta & Timing Console',
      toolbarTabs: ['Draw', '2000m', 'Timing', 'Results'],
      rows: [
        { label: 'Boat & Lane Draw', context: '6-lane heat allocation', tag: 'Lane Draw' },
        { label: 'Start-to-Finish Time Capture', context: 'Firebase Realtime DB sync', tag: 'Timing Log' },
        { label: 'Offline Field Timing', context: 'Zero local Wi-Fi ready', tag: 'Sync OK' },
      ],
      timelineLabel: '2000m Regatta · Firebase Realtime DB',
    },
    'basketmotion-ai': {
      workspaceLabel: 'Shot Tracking & Court Analytics',
      toolbarTabs: ['Heatmap', '1v1', '3v3', '5v5'],
      rows: [
        { label: 'Shot Chart Heatmap', context: 'Release angle & accuracy', tag: '68%' },
        { label: '1v1 / 3v3 / 5v5 Formats', context: 'Teams & tournaments log', tag: 'Match Mode' },
        { label: 'Personalized AI Coach', context: 'Shot selection & footwork', tag: 'AI Coach' },
      ],
      timelineLabel: 'Shot Analysis · 1v1 / 3v3 / 5v5',
    },
    'sailmotion-ai': {
      workspaceLabel: 'ILCA & MediaPipe Vision Workspace',
      toolbarTabs: ['MediaPipe', 'ILCA', 'Trim', 'Coach IA'],
      rows: [
        { label: 'MediaPipe Pose & Rig Scan', context: 'Sail angle & body vectors', tag: '32° Rig' },
        { label: 'Hiking Posture & Stability', context: 'Upwind VMG consistency', tag: '87% Stab' },
        { label: 'Personalized AI Coach', context: 'ILCA strategy & wind cues', tag: 'AI Coach' },
      ],
      timelineLabel: 'ILCA Session · MediaPipe Vision',
    },
    'sailmotion-race': {
      workspaceLabel: 'World Sailing & ILCA Race Hub',
      toolbarTabs: ['Draw List', 'Course', 'Rules', 'Results'],
      rows: [
        { label: 'Draw & Boat List', context: 'ILCA fleets & sail numbers', tag: 'Boat List' },
        { label: 'Course Marks & Laylines', context: 'On-water fleet progression', tag: 'Course Map' },
        { label: 'World Sailing & ILCA Rules', context: 'Live Results & fair play', tag: 'Live Results' },
      ],
      timelineLabel: 'Regatta Course · World Sailing Rules',
    },
  },
  fr: {
    'rowmotion-ai': {
      workspaceLabel: 'Biomécanique & Coach IA Aviron',
      toolbarTabs: ['Posture', 'Cadence', 'Puissance', 'Vitesse'],
      rows: [
        { label: 'Cadence · Puissance · Vitesse', context: 'Revue latérale du coup', tag: 'Phase 01' },
        { label: 'Séquence jambes-buste', context: 'Posture et alignement dorsal', tag: 'Phase 02' },
        { label: 'Coach IA personnalisé', context: 'Conseils techniques ciblés', tag: 'Coach IA' },
      ],
      timelineLabel: 'Cycle 2000 m · Télémétrie du coup',
    },
    'rowmotion-race': {
      workspaceLabel: 'Console Régates 2000 m & Chrono',
      toolbarTabs: ['Tirage', '2000m', 'Chrono', 'Résultats'],
      rows: [
        { label: 'Tirage au sort couloirs', context: 'Attribution 6 couloirs', tag: 'Couloirs' },
        { label: 'Chronométrage temps réel', context: 'Firebase Realtime DB', tag: 'Chrono' },
        { label: 'Mode sans Wi-Fi local', context: 'Synchronisation terrain', tag: 'Sync OK' },
      ],
      timelineLabel: 'Régate 2000 m · Firebase Realtime DB',
    },
    'basketmotion-ai': {
      workspaceLabel: 'Shot Tracking & Analyse Terrain',
      toolbarTabs: ['Heatmap', '1v1', '3v3', '5v5'],
      rows: [
        { label: 'Shot Chart Heatmap', context: 'Zones de réussite & tir', tag: '68%' },
        { label: 'Formats 1v1 / 3v3 / 5v5', context: 'Équipes & tournois', tag: 'Matchs' },
        { label: 'Coach IA personnalisé', context: 'Sélection de tir & appuis', tag: 'Coach IA' },
      ],
      timelineLabel: 'Shot Analysis · 1v1 / 3v3 / 5v5',
    },
    'sailmotion-ai': {
      workspaceLabel: 'Espace ILCA & Vision MediaPipe',
      toolbarTabs: ['MediaPipe', 'ILCA', 'Réglage', 'Coach IA'],
      rows: [
        { label: 'Squelette & Voile MediaPipe', context: 'Angle de voile & posture', tag: '32° Voile' },
        { label: 'Posture de rappel & stabilité', context: 'Régularité en classe ILCA', tag: '87% Stab' },
        { label: 'Coach IA personnalisé', context: 'Stratégie & conditions vent', tag: 'Coach IA' },
      ],
      timelineLabel: 'Session ILCA · Computer Vision',
    },
    'sailmotion-race': {
      workspaceLabel: 'Comité World Sailing & ILCA',
      toolbarTabs: ['Boat List', 'Parcours', 'Règles', 'Résultats'],
      rows: [
        { label: 'Draw & Boat List', context: 'Séries ILCA & numéros de voile', tag: 'Boat List' },
        { label: 'Bouées & Carte de Parcours', context: 'Suivi de flotte en direct', tag: 'Parcours' },
        { label: 'Règles World Sailing & ILCA', context: 'Live Results & Fair Play', tag: 'Live Results' },
      ],
      timelineLabel: 'Parcours · Règles World Sailing',
    },
  },
};

export function getApplications(lang: Language): MotionApplication[] {
  if (lang === 'en') return MOTION_APPLICATIONS;
  return MOTION_APPLICATIONS.map((app) => ({
    ...app,
    ...(FR_APPLICATIONS_OVERRIDES[app.slug] || {}),
  }));
}

export function getLocalizedApplicationBySlug(
  slug: string,
  lang: Language
): MotionApplication | undefined {
  return getApplications(lang).find((app) => app.slug === slug);
}

export function getTechnologyPillars(lang: Language): TechPillar[] {
  if (lang === 'en') return TECHNOLOGY_PILLARS;
  return TECHNOLOGY_PILLARS.map((pillar) => ({
    ...pillar,
    ...(FR_TECH_OVERRIDES[pillar.index] || {}),
  }));
}

export function getBrandValues(lang: Language): BrandValue[] {
  if (lang === 'en') return BRAND_VALUES;
  return BRAND_VALUES.map((val) => ({
    ...val,
    ...(FR_VALUES_OVERRIDES[val.index] || {}),
  }));
}
