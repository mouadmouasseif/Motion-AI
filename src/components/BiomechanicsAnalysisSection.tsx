import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Download, Pause, Play, Printer, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { MotionApplication, SportCategory } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv, printFormattedReport } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';

interface BiomechanicsAnalysisSectionProps {
  application: MotionApplication;
  syncedPhase?: { value: number; stamp: number } | null;
}

interface JointNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface AngleMeasurement {
  id: string;
  center: [number, number];
  startAngleRad: number;
  endAngleRad: number;
  degrees: number;
  color: string;
}

function computeAngleBetween(
  a: [number, number],
  vertex: [number, number],
  b: [number, number]
): { degrees: number; startAngle: number; endAngle: number } {
  const angA = Math.atan2(a[1] - vertex[1], a[0] - vertex[0]) + Math.PI / 2;
  const angB = Math.atan2(b[1] - vertex[1], b[0] - vertex[0]) + Math.PI / 2;
  let diff = Math.abs(angA - angB);
  if (diff > Math.PI) diff = 2 * Math.PI - diff;
  const degrees = Math.round((diff * 180) / Math.PI);

  // Order arc cleanly for d3.arc()
  let startAngle = angA;
  let endAngle = angB;
  let delta = endAngle - startAngle;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  endAngle = startAngle + delta;

  return { degrees, startAngle, endAngle };
}

function getKinematicsFrame(sport: SportCategory, progressPct: number) {
  const t = progressPct / 100;
  const wave = Math.sin(t * Math.PI * 2);
  const drive = (1 - Math.cos(t * Math.PI * 2)) / 2; // 0 at 0%, 1 at 50%, 0 at 100%

  if (sport === 'Rowing') {
    const footStretcher: [number, number] = [285, 215];
    const seatX = 240 - drive * 95;
    const hip: [number, number] = [seatX, 185];
    const knee: [number, number] = [
      (seatX + footStretcher[0]) / 2 - 12,
      198 - (1 - drive) * 44,
    ];
    const trunkAngle = -0.35 + drive * 0.85; // lean forward at catch -> layback at finish
    const shoulder: [number, number] = [
      hip[0] - Math.sin(trunkAngle) * 76,
      hip[1] - Math.cos(trunkAngle) * 76,
    ];
    const head: [number, number] = [
      shoulder[0] - Math.sin(trunkAngle) * 24,
      shoulder[1] - Math.cos(trunkAngle) * 24,
    ];
    const elbow: [number, number] = [
      shoulder[0] + 34 - drive * 42,
      shoulder[1] + 22,
    ];
    const wrist: [number, number] = [
      elbow[0] + 32 - drive * 26,
      elbow[1] - 4,
    ];
    const blade: [number, number] = [wrist[0] - 88, wrist[1] + 46 + wave * 8];

    const kneeMetric = computeAngleBetween(hip, knee, footStretcher);
    const trunkMetric = computeAngleBetween(shoulder, hip, knee);
    const oarMetric = computeAngleBetween(elbow, wrist, blade);

    return {
      nodes: [
        { id: 'head', label: 'Head', x: head[0], y: head[1] },
        { id: 'shoulder', label: 'Shoulder', x: shoulder[0], y: shoulder[1] },
        { id: 'elbow', label: 'Elbow', x: elbow[0], y: elbow[1] },
        { id: 'wrist', label: 'Grip', x: wrist[0], y: wrist[1] },
        { id: 'blade', label: 'Oar', x: blade[0], y: blade[1] },
        { id: 'hip', label: 'Hip', x: hip[0], y: hip[1] },
        { id: 'knee', label: 'Knee', x: knee[0], y: knee[1] },
        { id: 'ankle', label: 'Foot', x: footStretcher[0], y: footStretcher[1] },
      ] as JointNode[],
      bones: [
        [head, shoulder],
        [shoulder, hip],
        [hip, knee],
        [knee, footStretcher],
        [shoulder, elbow],
        [elbow, wrist],
        [wrist, blade],
      ] as [[number, number], [number, number]][],
      angles: [
        {
          id: 'primary',
          center: knee,
          startAngleRad: kneeMetric.startAngle,
          endAngleRad: kneeMetric.endAngle,
          degrees: kneeMetric.degrees,
          color: '#24D9FF',
        },
        {
          id: 'secondary',
          center: hip,
          startAngleRad: trunkMetric.startAngle,
          endAngleRad: trunkMetric.endAngle,
          degrees: trunkMetric.degrees,
          color: '#A96BFF',
        },
        {
          id: 'tertiary',
          center: wrist,
          startAngleRad: oarMetric.startAngle,
          endAngleRad: oarMetric.endAngle,
          degrees: oarMetric.degrees,
          color: '#FF6B1A',
        },
      ] as AngleMeasurement[],
      metrics: [kneeMetric.degrees, trunkMetric.degrees, oarMetric.degrees] as [
        number,
        number,
        number
      ],
    };
  }

  if (sport === 'Basketball') {
    const lift = drive * 38;
    const ankle: [number, number] = [148, 224 - lift];
    const kneeBend = (1 - drive) * 28;
    const knee: [number, number] = [166 + kneeBend * 0.45, 178 - lift + kneeBend * 0.3];
    const hip: [number, number] = [144, 136 - lift];
    const shoulder: [number, number] = [152, 86 - lift];
    const head: [number, number] = [156, 60 - lift];
    const elbow: [number, number] = [180, 64 - lift - drive * 16];
    const wrist: [number, number] = [194 + drive * 12, 42 - lift - drive * 18];
    const ball: [number, number] = [
      wrist[0] + drive * 68,
      wrist[1] - Math.sin(Math.min(1, t * 1.4) * Math.PI) * 32 - drive * 12,
    ];

    const elbowMetric = computeAngleBetween(shoulder, elbow, wrist);
    const kneeMetric = computeAngleBetween(hip, knee, ankle);
    const wristMetric = computeAngleBetween(elbow, wrist, [wrist[0] + 45, wrist[1] - 42]);

    return {
      nodes: [
        { id: 'head', label: 'Head', x: head[0], y: head[1] },
        { id: 'shoulder', label: 'Shoulder', x: shoulder[0], y: shoulder[1] },
        { id: 'elbow', label: 'Elbow', x: elbow[0], y: elbow[1] },
        { id: 'wrist', label: 'Wrist', x: wrist[0], y: wrist[1] },
        { id: 'ball', label: 'Ball', x: ball[0], y: ball[1] },
        { id: 'hip', label: 'Hip', x: hip[0], y: hip[1] },
        { id: 'knee', label: 'Knee', x: knee[0], y: knee[1] },
        { id: 'ankle', label: 'Ankle', x: ankle[0], y: ankle[1] },
      ] as JointNode[],
      bones: [
        [head, shoulder],
        [shoulder, hip],
        [hip, knee],
        [knee, ankle],
        [shoulder, elbow],
        [elbow, wrist],
        [wrist, ball],
      ] as [[number, number], [number, number]][],
      angles: [
        {
          id: 'primary',
          center: elbow,
          startAngleRad: elbowMetric.startAngle,
          endAngleRad: elbowMetric.endAngle,
          degrees: elbowMetric.degrees,
          color: '#FF6B1A',
        },
        {
          id: 'secondary',
          center: knee,
          startAngleRad: kneeMetric.startAngle,
          endAngleRad: kneeMetric.endAngle,
          degrees: kneeMetric.degrees,
          color: '#24D9FF',
        },
        {
          id: 'tertiary',
          center: wrist,
          startAngleRad: wristMetric.startAngle,
          endAngleRad: wristMetric.endAngle,
          degrees: wristMetric.degrees,
          color: '#A96BFF',
        },
      ] as AngleMeasurement[],
      metrics: [elbowMetric.degrees, kneeMetric.degrees, wristMetric.degrees] as [
        number,
        number,
        number
      ],
    };
  }

  // Sailing (ILCA Hiking & Mast Geometry)
  const heelRad = 0.08 + drive * 0.28;
  const mastBase: [number, number] = [195, 200];
  const mastTip: [number, number] = [
    mastBase[0] + Math.sin(heelRad) * 140,
    mastBase[1] - Math.cos(heelRad) * 140,
  ];
  const boomEnd: [number, number] = [
    mastBase[0] + 74,
    mastBase[1] - 26 + drive * 10,
  ];
  const foot: [number, number] = [184, 198];
  const knee: [number, number] = [152, 186];
  const hip: [number, number] = [122 - drive * 20, 182 - drive * 6];
  const shoulder: [number, number] = [74 - drive * 18, 174 - drive * 16];
  const head: [number, number] = [52 - drive * 14, 166 - drive * 18];
  const hand: [number, number] = [110, 152];

  const hikingMetric = computeAngleBetween(shoulder, hip, knee);
  const sailMetric = computeAngleBetween(mastTip, mastBase, boomEnd);
  const heelMetric = computeAngleBetween(mastTip, mastBase, [mastBase[0], mastBase[1] - 120]);

  return {
    nodes: [
      { id: 'head', label: 'Head', x: head[0], y: head[1] },
      { id: 'shoulder', label: 'Shoulder', x: shoulder[0], y: shoulder[1] },
      { id: 'hand', label: 'Tiller', x: hand[0], y: hand[1] },
      { id: 'hip', label: 'Hip', x: hip[0], y: hip[1] },
      { id: 'knee', label: 'Knee', x: knee[0], y: knee[1] },
      { id: 'foot', label: 'Strap', x: foot[0], y: foot[1] },
      { id: 'mastBase', label: 'Step', x: mastBase[0], y: mastBase[1] },
      { id: 'mastTip', label: 'Mast', x: mastTip[0], y: mastTip[1] },
    ] as JointNode[],
    bones: [
      [head, shoulder],
      [shoulder, hip],
      [hip, knee],
      [knee, foot],
      [shoulder, hand],
      [mastBase, mastTip],
      [mastBase, boomEnd],
      [mastTip, boomEnd],
    ] as [[number, number], [number, number]][],
    angles: [
      {
        id: 'primary',
        center: hip,
        startAngleRad: hikingMetric.startAngle,
        endAngleRad: hikingMetric.endAngle,
        degrees: hikingMetric.degrees,
        color: '#24D9FF',
      },
      {
        id: 'secondary',
        center: mastBase,
        startAngleRad: sailMetric.startAngle,
        endAngleRad: sailMetric.endAngle,
        degrees: sailMetric.degrees,
        color: '#A96BFF',
      },
      {
        id: 'tertiary',
        center: mastBase,
        startAngleRad: heelMetric.startAngle,
        endAngleRad: heelMetric.endAngle,
        degrees: Math.max(6, heelMetric.degrees),
        color: '#FF6B1A',
      },
    ] as AngleMeasurement[],
    metrics: [
      hikingMetric.degrees,
      sailMetric.degrees,
      Math.max(6, heelMetric.degrees),
    ] as [number, number, number],
  };
}

export const BiomechanicsAnalysisSection: React.FC<
  BiomechanicsAnalysisSectionProps
> = ({ application, syncedPhase }) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const b = t.detail.biomechanics;
  const prefersReduced = useReducedMotion();

  const [progress, setProgress] = useState<number>(36);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReduced);

  const xAxisRef = useRef<SVGGElement>(null);
  const yAxisRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!syncedPhase) return;
    setIsPlaying(false);
    setProgress(Math.max(0, Math.min(100, syncedPhase.value)));
  }, [syncedPhase]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev + 1.5) % 100);
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const sport = application.sport;
  const currentFrame = useMemo(
    () => getKinematicsFrame(sport, progress),
    [sport, progress]
  );

  // Sample entire 0..100 cycle for D3 line curves
  const curveSeries = useMemo(() => {
    const pts = d3.range(0, 102, 2).map((pct) => {
      const frame = getKinematicsFrame(sport, pct);
      return {
        pct,
        primary: frame.metrics[0],
        secondary: frame.metrics[1],
        tertiary: frame.metrics[2],
      };
    });
    return pts;
  }, [sport]);

  // D3 Arc generator for joint angle wedges in Skeletal SVG
  const arcGenerator = useMemo(
    () =>
      d3
        .arc<AngleMeasurement>()
        .innerRadius(12)
        .outerRadius(26)
        .startAngle((d) => d.startAngleRad)
        .endAngle((d) => d.endAngleRad),
    []
  );

  // D3 Scales & Line Generators for Joint Angle Progression Chart
  const chartW = 460;
  const chartH = 220;
  const margin = { top: 18, right: 20, bottom: 32, left: 40 };

  const xScale = useMemo(
    () =>
      d3
        .scaleLinear()
        .domain([0, 100])
        .range([margin.left, chartW - margin.right]),
    [chartW, margin.left, margin.right]
  );

  const yScale = useMemo(
    () =>
      d3
        .scaleLinear()
        .domain([0, 180])
        .range([chartH - margin.bottom, margin.top]),
    [chartH, margin.bottom, margin.top]
  );

  const primaryLinePath = useMemo(() => {
    const gen = d3
      .line<(typeof curveSeries)[number]>()
      .x((d) => xScale(d.pct))
      .y((d) => yScale(d.primary))
      .curve(d3.curveCatmullRom.alpha(0.5));
    return gen(curveSeries) ?? '';
  }, [curveSeries, xScale, yScale]);

  const secondaryLinePath = useMemo(() => {
    const gen = d3
      .line<(typeof curveSeries)[number]>()
      .x((d) => xScale(d.pct))
      .y((d) => yScale(d.secondary))
      .curve(d3.curveCatmullRom.alpha(0.5));
    return gen(curveSeries) ?? '';
  }, [curveSeries, xScale, yScale]);

  const tertiaryLinePath = useMemo(() => {
    const gen = d3
      .line<(typeof curveSeries)[number]>()
      .x((d) => xScale(d.pct))
      .y((d) => yScale(d.tertiary))
      .curve(d3.curveCatmullRom.alpha(0.5));
    return gen(curveSeries) ?? '';
  }, [curveSeries, xScale, yScale]);

  // Render D3 axes cleanly into SVG groups
  useEffect(() => {
    if (xAxisRef.current) {
      const axisBottom = d3
        .axisBottom(xScale)
        .ticks(5)
        .tickFormat((d) => `${d}%`);
      const sel = d3.select(xAxisRef.current);
      sel.call(axisBottom);
      sel.selectAll('text').attr('fill', '#94A3B8').style('font-size', '10px');
      sel.selectAll('path, line').attr('stroke', 'rgba(255,255,255,0.16)');
    }

    if (yAxisRef.current) {
      const axisLeft = d3
        .axisLeft(yScale)
        .ticks(4)
        .tickFormat((d) => `${d}°`);
      const sel = d3.select(yAxisRef.current);
      sel.call(axisLeft);
      sel.selectAll('text').attr('fill', '#94A3B8').style('font-size', '10px');
      sel.selectAll('path, line').attr('stroke', 'rgba(255,255,255,0.16)');
    }
  }, [xScale, yScale]);

  const phaseLabels = b.phaseSummary[sport];
  const phaseIdx = Math.min(3, Math.floor((progress / 100) * 4));

  const handleExportCsv = () => {
    triggerHaptic('success');
    downloadCsv(
      `${application.slug}-biomechanics-cycle.csv`,
      [
        'CyclePct',
        b.primaryJointLabel[sport],
        b.secondaryJointLabel[sport],
        b.tertiaryJointLabel[sport],
      ],
      curveSeries.map((pt) => [pt.pct, pt.primary, pt.secondary, pt.tertiary])
    );
  };

  const handlePrintReport = () => {
    triggerHaptic('tap');
    printFormattedReport(
      {
        title: `${application.name} — ${b.title}`,
        subtitle: b.subtitle,
        appTag: application.sport,
        sections: [
          {
            heading: `${phaseLabels[phaseIdx]} · ${Math.round(progress)}%`,
            metrics: [
              { label: b.primaryJointLabel[sport], value: `${currentFrame.metrics[0]}°` },
              { label: b.secondaryJointLabel[sport], value: `${currentFrame.metrics[1]}°` },
              { label: b.tertiaryJointLabel[sport], value: `${currentFrame.metrics[2]}°` },
            ],
            note: application.solutionApproach,
          },
          {
            heading: b.chartTitle,
            table: {
              headers: [
                'Cycle %',
                b.primaryJointLabel[sport],
                b.secondaryJointLabel[sport],
                b.tertiaryJointLabel[sport],
              ],
              rows: curveSeries
                .filter((_, idx) => idx % 5 === 0)
                .map((pt) => [
                  `${pt.pct}%`,
                  `${pt.primary}°`,
                  `${pt.secondary}°`,
                  `${pt.tertiary}°`,
                ]),
            },
          },
        ],
      },
      `${application.slug}-biomechanics-report.html`
    );
  };

  return (
    <section
      id="biomechanics"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: application.accentHex }}
            >
              {b.eyebrow}
            </p>
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-white/12 bg-[#0D0E1B] text-slate-400">
              {b.d3Tag}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white">
            {b.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl">
            {b.subtitle}
          </p>
        </div>

        {/* Cycle Playback, Scrubber & Export Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('soft');
              setIsPlaying((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isPlaying ? b.pauseLabel : b.playLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setIsPlaying(false);
              setProgress(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#0D0E1B] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{b.resetLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#0D0E1B] hover:border-[#24D9FF]/50 hover:text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#0D0E1B] hover:border-[#24D9FF]/50 hover:text-white cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#A96BFF]" aria-hidden="true" />
            <span>{isFr ? 'Rapport PDF' : 'Print Report'}</span>
          </button>
        </div>
      </div>

      {/* Main D3 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 6 Cols: Dynamic SVG Skeletal Keypoints & D3 Angle Arcs */}
        <div className="lg:col-span-6 rounded-2xl border border-white/12 bg-[#0D0E1B] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-xl font-bold uppercase text-white">
              {b.skeletalTitle}
            </h3>
            <span className="font-mono text-xs text-[#24D9FF]">
              {phaseLabels[phaseIdx]} · {Math.round(progress)}%
            </span>
          </div>

          <div className="relative rounded-xl border border-white/8 bg-[#070710] p-3 flex items-center justify-center">
            <svg viewBox="0 0 360 250" className="w-full h-60 sm:h-64">
              {/* Background grid lines */}
              <g stroke="rgba(255,255,255,0.04)" strokeWidth="1">
                <line x1="0" y1="60" x2="360" y2="60" />
                <line x1="0" y1="120" x2="360" y2="120" />
                <line x1="0" y1="180" x2="360" y2="180" />
                <line x1="90" y1="0" x2="90" y2="250" />
                <line x1="180" y1="0" x2="180" y2="250" />
                <line x1="270" y1="0" x2="270" y2="250" />
              </g>

              {/* Baseline reference plane */}
              <line
                x1="20"
                y1="226"
                x2="340"
                y2="226"
                stroke="rgba(36,217,255,0.22)"
                strokeWidth="1.2"
              />

              {/* D3 Joint Angle Arcs */}
              {currentFrame.angles.map((angle) => (
                <g
                  key={angle.id}
                  transform={`translate(${angle.center[0]}, ${angle.center[1]})`}
                >
                  <path
                    d={arcGenerator(angle) ?? ''}
                    fill={angle.color}
                    fillOpacity={0.22}
                    stroke={angle.color}
                    strokeWidth={1.3}
                  />
                  <text
                    x={18}
                    y={-14}
                    fill={angle.color}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {angle.degrees}°
                  </text>
                </g>
              ))}

              {/* Kinetic Skeleton Bones */}
              {currentFrame.bones.map(([a, bPt], idx) => (
                <line
                  key={idx}
                  x1={a[0]}
                  y1={a[1]}
                  x2={bPt[0]}
                  y2={bPt[1]}
                  stroke={idx === 1 || idx === 5 ? '#A96BFF' : '#24D9FF'}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
              ))}

              {/* Keypoint Joint Circles */}
              {currentFrame.nodes.map((node) => (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={7}
                    fill="rgba(36,217,255,0.2)"
                  />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={3.5}
                    fill="#FFFFFF"
                    stroke="#24D9FF"
                    strokeWidth={1.5}
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* Interactive Cycle Scrubber */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between text-xs mb-2">
              <label
                htmlFor="bio-cycle-scrubber"
                className="font-medium text-slate-300"
              >
                {b.phaseLabel}
              </label>
              <span className="font-mono text-slate-200 tabular-nums">
                {Math.round(progress)}% / 100%
              </span>
            </div>
            <input
              id="bio-cycle-scrubber"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(progress)}
              onChange={(e) => {
                triggerHaptic('soft');
                setIsPlaying(false);
                setProgress(Number(e.target.value));
              }}
              className="w-full accent-[#24D9FF] cursor-pointer"
            />
          </div>
        </div>

        {/* Right 6 Cols: D3 Multi-Curve Joint Angle Telemetry */}
        <div className="lg:col-span-6 rounded-2xl border border-white/12 bg-[#0D0E1B] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-xl font-bold uppercase text-white mb-4">
              {b.chartTitle}
            </h3>

            {/* 3 Live Degree Readouts */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="p-3 rounded-xl border border-[#24D9FF]/25 bg-[#070710]">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 truncate">
                  {b.primaryJointLabel[sport]}
                </p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#24D9FF] mt-1">
                  {currentFrame.metrics[0]}°
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#8D3CFF]/30 bg-[#070710]">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 truncate">
                  {b.secondaryJointLabel[sport]}
                </p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#A96BFF] mt-1">
                  {currentFrame.metrics[1]}°
                </p>
              </div>
              <div className="p-3 rounded-xl border border-[#FF6B1A]/30 bg-[#070710]">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 truncate">
                  {b.tertiaryJointLabel[sport]}
                </p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#FF6B1A] mt-1">
                  {currentFrame.metrics[2]}°
                </p>
              </div>
            </div>

            {/* D3 Curve Visualization */}
            <div className="rounded-xl border border-white/8 bg-[#070710] p-3">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 overflow-visible"
              >
                {/* Horizontal grid references */}
                {[45, 90, 135].map((deg) => (
                  <line
                    key={deg}
                    x1={margin.left}
                    x2={chartW - margin.right}
                    y1={yScale(deg)}
                    y2={yScale(deg)}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* D3 Axes */}
                <g
                  ref={xAxisRef}
                  transform={`translate(0, ${chartH - margin.bottom})`}
                />
                <g ref={yAxisRef} transform={`translate(${margin.left}, 0)`} />

                {/* D3 CatmullRom Paths */}
                <path
                  d={primaryLinePath}
                  fill="none"
                  stroke="#24D9FF"
                  strokeWidth={2.4}
                />
                <path
                  d={secondaryLinePath}
                  fill="none"
                  stroke="#A96BFF"
                  strokeWidth={2}
                />
                <path
                  d={tertiaryLinePath}
                  fill="none"
                  stroke="#FF6B1A"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                />

                {/* Active Cycle Cursor Line */}
                <line
                  x1={xScale(progress)}
                  x2={xScale(progress)}
                  y1={margin.top}
                  y2={chartH - margin.bottom}
                  stroke="#FFFFFF"
                  strokeOpacity={0.6}
                  strokeWidth={1.2}
                />
                <circle
                  cx={xScale(progress)}
                  cy={yScale(currentFrame.metrics[0])}
                  r={4.2}
                  fill="#24D9FF"
                  stroke="#FFFFFF"
                  strokeWidth={1.2}
                />
                <circle
                  cx={xScale(progress)}
                  cy={yScale(currentFrame.metrics[1])}
                  r={3.8}
                  fill="#A96BFF"
                  stroke="#FFFFFF"
                  strokeWidth={1.2}
                />
              </svg>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>{b.cycleAxisLabel}</span>
            <span>{b.angleAxisLabel}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
