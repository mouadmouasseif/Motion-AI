import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Download,
  Play,
  Printer,
  RotateCcw,
  Save,
  Shuffle,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { MotionApplication } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv, printFormattedReport } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';
import { saveAthleteSession } from '../utils/storage';
import { logAnalyticsEvent } from '../lib/firebase';

interface InteractiveAppSandboxProps {
  application: MotionApplication;
}

type BasketFormat = '1v1' | '3v3' | '5v5';

const BASKET_ZONE_STATS: Record<
  BasketFormat,
  Record<string, { attempts: number; pct: number }>
> = {
  '1v1': {
    'left-corner': { attempts: 18, pct: 61 },
    'left-wing': { attempts: 29, pct: 69 },
    'top-key': { attempts: 34, pct: 74 },
    paint: { attempts: 42, pct: 76 },
    'right-wing': { attempts: 24, pct: 62 },
  },
  '3v3': {
    'left-corner': { attempts: 26, pct: 65 },
    'left-wing': { attempts: 31, pct: 68 },
    'top-key': { attempts: 38, pct: 71 },
    paint: { attempts: 36, pct: 72 },
    'right-wing': { attempts: 28, pct: 64 },
  },
  '5v5': {
    'left-corner': { attempts: 32, pct: 59 },
    'left-wing': { attempts: 22, pct: 55 },
    'top-key': { attempts: 27, pct: 63 },
    paint: { attempts: 49, pct: 69 },
    'right-wing': { attempts: 25, pct: 60 },
  },
};

const ROW_RACE_CREWS = [
  'Rabat Rowing Club',
  'Antwerp Sculls',
  'Bouregreg Aviron',
  'Aviron Lyon Caluire',
  'Casa Marina Club',
  'Nordic Boat Club',
];

const SAIL_RACE_FLEET = [
  { sail: 'ILCA 2147', skipper: 'M. Tazi', basePts: 4 },
  { sail: 'ILCA 2084', skipper: 'E. Lefevre', basePts: 7 },
  { sail: 'ILCA 1982', skipper: 'H. Benali', basePts: 9 },
  { sail: 'ILCA 2054', skipper: 'N. Rossi', basePts: 12 },
  { sail: 'ILCA 1895', skipper: 'I. Chraibi', basePts: 15 },
  { sail: 'ILCA 1930', skipper: 'T. Navarro', basePts: 18 },
];

export const InteractiveAppSandbox: React.FC<InteractiveAppSandboxProps> = ({
  application,
}) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const s = t.detail.sandbox;
  const speedUnit = language === 'fr' ? 'nds' : 'kts';

  // --- Save Session to Local Leaderboard state ---
  const [athleteName, setAthleteName] = useState('');
  const [clubName, setClubName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // --- BasketMotion AI state ---
  const [basketFormat, setBasketFormat] = useState<BasketFormat>('3v3');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('top-key');

  // --- RowMotion AI state ---
  const [cadence, setCadence] = useState<number>(32);
  const [driveForce, setDriveForce] = useState<number>(78);

  // --- RowMotion RACE state ---
  const [lanes, setLanes] = useState<
    { lane: number; crew: string; speedFactor: number }[]
  >(() =>
    ROW_RACE_CREWS.map((crew, idx) => ({
      lane: idx + 1,
      crew,
      speedFactor: 1 + (5 - idx) * 0.015,
    }))
  );
  const [raceRunning, setRaceRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [offlineMode, setOfflineMode] = useState(true);

  useEffect(() => {
    if (!raceRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.25;
        if (next >= 398) {
          setRaceRunning(false);
          triggerHaptic('success');
          return 398;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [raceRunning]);

  // --- SailMotion AI state ---
  const [windSpeed, setWindSpeed] = useState<number>(14);
  const [heelAngle, setHeelAngle] = useState<number>(8);

  // --- SailMotion RACE state ---
  const [fleetFlights, setFleetFlights] = useState<
    { sail: string; skipper: string; flight: 'Yellow' | 'Blue'; order: number; basePts: number }[]
  >(() =>
    SAIL_RACE_FLEET.map((item, idx) => ({
      ...item,
      flight: idx % 2 === 0 ? 'Yellow' : 'Blue',
      order: idx + 1,
    }))
  );
  const [legIndex, setLegIndex] = useState<number>(1);

  // Computed RowMotion AI metrics
  const rowMetrics = useMemo(() => {
    const powerW = Math.round(145 + cadence * 3.1 + driveForce * 1.45);
    const boatSpeedKmh = Number((13.4 + (powerW - 220) * 0.042).toFixed(1));
    const totalSec2000 = Math.max(365, Math.round(7200 / boatSpeedKmh));
    const mins = Math.floor(totalSec2000 / 60);
    const secs = (totalSec2000 % 60).toString().padStart(2, '0');
    const cue =
      cadence >= 34
        ? s.rowAi.cueHigh
        : cadence >= 28
        ? s.rowAi.cueOptimal
        : s.rowAi.cueLow;

    return {
      powerW,
      boatSpeedKmh,
      split2000m: `${mins}:${secs}.4`,
      cue,
    };
  }, [cadence, driveForce, s.rowAi]);

  // Computed SailMotion AI metrics
  const sailMetrics = useMemo(() => {
    const optimalSailAngle = Math.round(Math.max(18, Math.min(48, 22 + windSpeed * 0.65 - heelAngle * 0.2)));
    const heelPenalty = Math.abs(heelAngle - 7) * 0.14;
    const speed = Number(Math.max(4.5, 6.2 + windSpeed * 0.44 - heelPenalty).toFixed(1));
    const stability = Math.round(Math.max(54, Math.min(98, 96 - Math.abs(heelAngle - 6) * 2.1)));
    const cue =
      heelAngle < 4
        ? s.sailAi.cueFlat
        : heelAngle <= 12
        ? s.sailAi.cueBalanced
        : s.sailAi.cueOverheeled;

    return { optimalSailAngle, speed, stability, cue };
  }, [windSpeed, heelAngle, s.sailAi]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const r = (sec % 60).toFixed(1).padStart(4, '0');
    return `${m}:${r}`;
  };

  const renderBasketSandbox = () => {
    const activeZone =
      s.basket.zones.find((z) => z.id === selectedZoneId) ?? s.basket.zones[0];
    const zoneStat = BASKET_ZONE_STATS[basketFormat][activeZone.id];

    const zoneButtons = [
      { id: 'left-corner', x: 18, y: 120 },
      { id: 'left-wing', x: 46, y: 66 },
      { id: 'top-key', x: 140, y: 40 },
      { id: 'paint', x: 140, y: 98 },
      { id: 'right-wing', x: 234, y: 66 },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-300 max-w-2xl">{s.basket.subtitle}</p>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-white/12 bg-[#070710]">
            {(['1v1', '3v3', '5v5'] as BasketFormat[]).map((fmt) => {
              const active = basketFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    triggerHaptic('select');
                    setBasketFormat(fmt);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-mono font-semibold rounded transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF6B1A] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-xl border border-white/10 bg-[#070710] p-4 flex items-center justify-center">
            <svg viewBox="0 0 280 156" className="w-full max-w-md h-auto">
              {/* Half-court markings */}
              <rect x="10" y="10" width="260" height="136" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
              <rect x="104" y="80" width="72" height="66" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
              <circle cx="140" cy="80" r="22" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
              <path d="M 32 146 L 32 94 A 108 100 0 0 1 248 94 L 248 146" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.4" />
              <line x1="124" y1="138" x2="156" y2="138" stroke="#FF6B1A" strokeWidth="2.5" />
              <circle cx="140" cy="130" r="5" fill="none" stroke="#FF6B1A" strokeWidth="1.8" />

              {/* Interactive Court Zones */}
              {zoneButtons.map((zb) => {
                const stat = BASKET_ZONE_STATS[basketFormat][zb.id];
                const isSelected = selectedZoneId === zb.id;
                return (
                  <g
                    key={zb.id}
                    onClick={() => {
                      triggerHaptic('select');
                      setSelectedZoneId(zb.id);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={zb.x}
                      cy={zb.y}
                      r={isSelected ? 22 : 17}
                      fill={
                        isSelected
                          ? 'rgba(255,107,26,0.34)'
                          : 'rgba(36,217,255,0.14)'
                      }
                      stroke={isSelected ? '#FF6B1A' : '#24D9FF'}
                      strokeWidth={isSelected ? 2 : 1}
                    />
                    <text
                      x={zb.x}
                      y={zb.y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {stat.pct}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-white/10 bg-[#070710] p-6 flex flex-col justify-between gap-5">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#FF6B1A]">
                {s.basket.zonePrompt} · {basketFormat}
              </p>
              <h3 className="font-display text-3xl font-bold uppercase text-white mt-1">
                {activeZone.label}
              </h3>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="p-4 rounded-lg border border-white/8 bg-[#0B0C18]">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    {s.basket.accuracy}
                  </p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-[#FF6B1A] mt-1">
                    {zoneStat.pct}%
                  </p>
                </div>
                <div className="p-4 rounded-lg border border-white/8 bg-[#0B0C18]">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    {s.basket.attempts}
                  </p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-white mt-1">
                    {zoneStat.attempts}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-[#24D9FF]/25 bg-[#0B0C18]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#24D9FF] mb-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{s.basket.coachCue}</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {activeZone.cue}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRowAiSandbox = () => (
    <div className="space-y-6">
      <p className="text-sm text-slate-300 max-w-2xl">{s.rowAi.subtitle}</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#070710] p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="cadence-range" className="font-medium text-slate-200">
                {s.rowAi.cadenceSlider}
              </label>
              <span className="font-mono font-bold text-[#24D9FF]">{cadence} spm</span>
            </div>
            <input
              id="cadence-range"
              type="range"
              min={20}
              max={38}
              value={cadence}
              onChange={(e) => {
                triggerHaptic('soft');
                setCadence(Number(e.target.value));
              }}
              className="w-full accent-[#24D9FF] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="drive-range" className="font-medium text-slate-200">
                {s.rowAi.driveSlider}
              </label>
              <span className="font-mono font-bold text-[#A96BFF]">{driveForce}%</span>
            </div>
            <input
              id="drive-range"
              type="range"
              min={45}
              max={100}
              value={driveForce}
              onChange={(e) => {
                triggerHaptic('soft');
                setDriveForce(Number(e.target.value));
              }}
              className="w-full accent-[#8D3CFF] cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-lg border border-[#24D9FF]/25 bg-[#0B0C18]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#24D9FF] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.rowAi.coachCue}</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{rowMetrics.cue}</p>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-white/10 bg-[#070710] p-5 flex flex-col justify-between">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              {s.rowAi.estPower}
            </p>
            <p className="font-mono text-4xl font-bold tabular-nums text-[#24D9FF] my-4">
              {rowMetrics.powerW} <span className="text-base text-slate-300">W</span>
            </p>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#24D9FF] transition-all"
                style={{ width: `${Math.min(100, (rowMetrics.powerW / 420) * 100)}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#070710] p-5 flex flex-col justify-between">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              {s.rowAi.estSpeed}
            </p>
            <p className="font-mono text-4xl font-bold tabular-nums text-white my-4">
              {rowMetrics.boatSpeedKmh}{' '}
              <span className="text-base text-[#A96BFF]">km/h</span>
            </p>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#8D3CFF] transition-all"
                style={{ width: `${Math.min(100, (rowMetrics.boatSpeedKmh / 22) * 100)}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#070710] p-5 flex flex-col justify-between">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              {s.rowAi.est2000m}
            </p>
            <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-white my-4">
              {rowMetrics.split2000m}
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              2000m Olympic Course
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRowRaceSandbox = () => {
    const shuffleLanes = () => {
      triggerHaptic('select');
      const shuffled = [...ROW_RACE_CREWS].sort(() => Math.random() - 0.5);
      setLanes(
        shuffled.map((crew, idx) => ({
          lane: idx + 1,
          crew,
          speedFactor: 0.96 + Math.random() * 0.08,
        }))
      );
      setRaceRunning(false);
      setElapsedSec(0);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-300 max-w-2xl">{s.rowRace.subtitle}</p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={shuffleLanes}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#070710] hover:border-[#8D3CFF]/60 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#A96BFF]" aria-hidden="true" />
              <span>{s.rowRace.shuffleDraw}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                if (elapsedSec >= 398) setElapsedSec(0);
                setRaceRunning((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.rowRace.startRace}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setRaceRunning(false);
                setElapsedSec(0);
              }}
              aria-label={s.rowRace.resetRace}
              className="inline-flex items-center justify-center p-2 text-slate-300 hover:text-white border border-white/15 rounded-lg bg-[#070710] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/10 bg-[#070710]">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('select');
              setOfflineMode((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer"
          >
            {offlineMode ? (
              <WifiOff className="w-4 h-4 text-[#FF6B1A]" aria-hidden="true" />
            ) : (
              <Wifi className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
            )}
            <span className={offlineMode ? 'text-[#FF6B1A]' : 'text-[#24D9FF]'}>
              {offlineMode ? s.rowRace.offlineToggleOn : s.rowRace.offlineToggleOff}
            </span>
          </button>
          <span className="text-xs text-slate-400">
            {offlineMode ? s.rowRace.queuedNote : s.rowRace.syncedNote}
          </span>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#070710] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">{s.rowRace.laneCol}</th>
                <th className="py-3 px-4">{s.rowRace.crewCol}</th>
                <th className="py-3 px-4">{s.rowRace.distanceCol}</th>
                <th className="py-3 px-4 text-right">{s.rowRace.elapsedCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {lanes.map((item) => {
                const distance = Math.min(
                  2000,
                  Math.round(elapsedSec * 5.05 * item.speedFactor)
                );
                const pct = (distance / 2000) * 100;
                return (
                  <tr key={item.lane}>
                    <td className="py-3 px-4 font-mono font-bold text-[#A96BFF]">
                      L{item.lane}
                    </td>
                    <td className="py-3 px-4 font-medium text-white">
                      {item.crew}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#8D3CFF] to-[#24D9FF] transition-all duration-100"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-300 w-14 text-right">
                          {distance}m
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#24D9FF]">
                      {distance >= 2000
                        ? `${s.rowRace.finishStatus} · ${formatTimer(
                            2000 / (5.05 * item.speedFactor)
                          )}`
                        : elapsedSec > 0
                        ? `${formatTimer(elapsedSec)}`
                        : s.rowRace.readyStatus}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSailAiSandbox = () => (
    <div className="space-y-6">
      <p className="text-sm text-slate-300 max-w-2xl">{s.sailAi.subtitle}</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#070710] p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="wind-range" className="font-medium text-slate-200">
                {s.sailAi.windSlider}
              </label>
              <span className="font-mono font-bold text-[#24D9FF]">
                {windSpeed} {speedUnit}
              </span>
            </div>
            <input
              id="wind-range"
              type="range"
              min={6}
              max={24}
              value={windSpeed}
              onChange={(e) => {
                triggerHaptic('soft');
                setWindSpeed(Number(e.target.value));
              }}
              className="w-full accent-[#24D9FF] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="heel-range" className="font-medium text-slate-200">
                {s.sailAi.heelSlider}
              </label>
              <span className="font-mono font-bold text-[#A96BFF]">{heelAngle}°</span>
            </div>
            <input
              id="heel-range"
              type="range"
              min={0}
              max={28}
              value={heelAngle}
              onChange={(e) => {
                triggerHaptic('soft');
                setHeelAngle(Number(e.target.value));
              }}
              className="w-full accent-[#8D3CFF] cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-lg border border-[#24D9FF]/25 bg-[#0B0C18]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#24D9FF] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.sailAi.coachCue}</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{sailMetrics.cue}</p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#070710] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-center py-2">
            <svg viewBox="0 0 260 130" className="w-full max-w-sm h-32">
              <line x1="20" y1="108" x2="240" y2="108" stroke="rgba(36,217,255,0.3)" strokeWidth="1.2" />
              <g transform={`rotate(${heelAngle} 130 104)`}>
                {/* Hull */}
                <path d="M 96 104 L 164 104 L 172 95 L 88 95 Z" fill="rgba(255,255,255,0.08)" stroke="#24D9FF" strokeWidth="1.4" />
                {/* Mast & Sail */}
                <line x1="130" y1="95" x2="130" y2="16" stroke="#FFFFFF" strokeWidth="1.8" />
                <path d="M 130 18 Q 168 55 158 92 L 130 92 Z" fill="rgba(36,217,255,0.18)" stroke="#24D9FF" strokeWidth="1.4" />
                {/* MediaPipe Hiking Sailor Vectors */}
                <polyline points="98,96 74,84 56,74" fill="none" stroke="#A96BFF" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="98" cy="96" r="3" fill="#A96BFF" />
                <circle cx="74" cy="84" r="3" fill="#24D9FF" />
                <circle cx="56" cy="74" r="3.5" fill="#FFFFFF" />
              </g>
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg border border-white/8 bg-[#0B0C18]">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {s.sailAi.sailAngle}
              </p>
              <p className="font-mono text-2xl font-bold tabular-nums text-[#24D9FF] mt-1">
                {sailMetrics.optimalSailAngle}°
              </p>
            </div>
            <div className="p-3.5 rounded-lg border border-white/8 bg-[#0B0C18]">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {s.sailAi.boatSpeed}
              </p>
              <p className="font-mono text-2xl font-bold tabular-nums text-white mt-1">
                {sailMetrics.speed} <span className="text-xs text-slate-400">{speedUnit}</span>
              </p>
            </div>
            <div className="p-3.5 rounded-lg border border-white/8 bg-[#0B0C18]">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">
                {s.sailAi.stability}
              </p>
              <p className="font-mono text-2xl font-bold tabular-nums text-[#A96BFF] mt-1">
                {sailMetrics.stability}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSailRaceSandbox = () => {
    const shuffleFleet = () => {
      triggerHaptic('select');
      const shuffled = [...SAIL_RACE_FLEET].sort(() => Math.random() - 0.5);
      setFleetFlights(
        shuffled.map((item, idx) => ({
          ...item,
          flight: idx < 3 ? 'Yellow' : 'Blue',
          order: idx + 1,
        }))
      );
    };

    const currentLeg = s.sailRace.legLabels[legIndex] ?? s.sailRace.legLabels[0];

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-300 max-w-2xl">{s.sailRace.subtitle}</p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={shuffleFleet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#070710] hover:border-[#24D9FF]/60 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
              <span>{s.sailRace.runDraw}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setLegIndex((prev) => (prev + 1) % s.sailRace.legLabels.length);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.sailRace.advanceLeg}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#070710] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">{s.sailRace.boatCol}</th>
                <th className="py-3 px-4">{s.sailRace.flightCol}</th>
                <th className="py-3 px-4">{s.sailRace.markCol}</th>
                <th className="py-3 px-4 text-right">{s.sailRace.ptsCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {fleetFlights.map((boat) => (
                <tr key={boat.sail}>
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-[#24D9FF] mr-2">
                      {boat.sail}
                    </span>
                    <span className="text-white">{boat.skipper}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">
                    {boat.flight}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#A96BFF]">
                    {currentLeg}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-white">
                    {boat.basePts + legIndex}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const handleSaveSession = () => {
    const cleanAthlete = athleteName.trim() || (isFr ? 'Athlète Local' : 'Local Athlete');
    const cleanClub = clubName.trim() || 'MOTION AI Lab';

    if (application.slug === 'rowmotion-ai') {
      const score = Math.min(99, Math.max(70, Math.round(74 + rowMetrics.powerW * 0.06)));
      saveAthleteSession({
        appSlug: application.slug,
        appName: application.name,
        sport: 'Rowing',
        athlete: cleanAthlete,
        club: cleanClub,
        primaryStat: rowMetrics.split2000m,
        summaryLine: `${cadence} spm · ${rowMetrics.powerW} W · ${rowMetrics.boatSpeedKmh} km/h`,
        aiScore: score,
        cadenceSpm: cadence,
        powerW: rowMetrics.powerW,
        speedKmh: rowMetrics.boatSpeedKmh,
        splitTime: rowMetrics.split2000m,
      });
    } else if (application.slug === 'sailmotion-ai') {
      const score = Math.min(99, Math.max(70, Math.round(sailMetrics.stability * 0.65 + sailMetrics.speed * 2.5)));
      saveAthleteSession({
        appSlug: application.slug,
        appName: application.name,
        sport: 'Sailing',
        athlete: cleanAthlete,
        club: cleanClub,
        primaryStat: `${sailMetrics.speed} ${speedUnit}`,
        summaryLine: `${sailMetrics.speed} ${speedUnit} · ${sailMetrics.optimalSailAngle}° · ${sailMetrics.stability}%`,
        aiScore: score,
        avgSpeedKts: sailMetrics.speed,
        sailAngleDeg: sailMetrics.optimalSailAngle,
        stabilityPct: sailMetrics.stability,
        regattaPoints: Math.max(1, 20 - Math.round(sailMetrics.speed)),
      });
    } else if (application.slug === 'basketmotion-ai') {
      const stat = BASKET_ZONE_STATS[basketFormat][selectedZoneId] ?? { pct: 68, attempts: 30 };
      saveAthleteSession({
        appSlug: application.slug,
        appName: application.name,
        sport: 'Basketball',
        athlete: cleanAthlete,
        club: cleanClub,
        primaryStat: `${stat.pct}%`,
        summaryLine: `${basketFormat} · ${selectedZoneId} (${stat.attempts} shots)`,
        aiScore: Math.min(99, Math.max(68, stat.pct + 18)),
        format: basketFormat,
        shotAccuracyPct: stat.pct,
      });
    } else if (application.slug === 'rowmotion-race') {
      const leader = lanes[0];
      saveAthleteSession({
        appSlug: application.slug,
        appName: application.name,
        sport: 'Rowing',
        athlete: leader?.crew ?? cleanAthlete,
        club: cleanClub,
        primaryStat: formatTimer(elapsedSec || 396),
        summaryLine: `2000m Draw · L1 ${leader?.crew ?? 'Lane 1'}`,
        aiScore: 88,
        cadenceSpm: 32,
        powerW: 310,
        speedKmh: 18.1,
        splitTime: formatTimer(elapsedSec || 396),
      });
    } else {
      const topBoat = fleetFlights[0];
      saveAthleteSession({
        appSlug: application.slug,
        appName: application.name,
        sport: 'Sailing',
        athlete: topBoat?.skipper ?? cleanAthlete,
        club: cleanClub,
        primaryStat: `${topBoat?.basePts ?? 4} pts`,
        summaryLine: `${topBoat?.sail ?? 'ILCA'} · ${topBoat?.flight ?? 'Yellow'} Flight`,
        aiScore: 90,
        avgSpeedKts: 11.8,
        sailAngleDeg: 31,
        stabilityPct: 89,
        regattaPoints: (topBoat?.basePts ?? 4) + legIndex,
      });
    }

    logAnalyticsEvent('session_saved', {
      app_slug: application.slug,
      sport: application.sport,
      language,
    });
    triggerHaptic('success');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleExportCsv = () => {
    triggerHaptic('success');
    if (application.slug === 'basketmotion-ai') {
      downloadCsv(
        `basketmotion-${basketFormat}-zones.csv`,
        ['Format', 'Zone', 'AccuracyPct', 'Attempts'],
        s.basket.zones.map((z) => [
          basketFormat,
          z.label,
          BASKET_ZONE_STATS[basketFormat][z.id]?.pct ?? 0,
          BASKET_ZONE_STATS[basketFormat][z.id]?.attempts ?? 0,
        ])
      );
      return;
    }
    if (application.slug === 'rowmotion-ai') {
      downloadCsv(
        'rowmotion-ai-session.csv',
        ['CadenceSPM', 'DriveForcePct', 'EstPowerW', 'EstSpeedKmh', 'Est2000mSplit'],
        [[cadence, driveForce, rowMetrics.powerW, rowMetrics.boatSpeedKmh, rowMetrics.split2000m]]
      );
      return;
    }
    if (application.slug === 'rowmotion-race') {
      downloadCsv(
        'rowmotion-race-2000m-draw.csv',
        ['Lane', 'Crew', 'DistanceM', 'ElapsedSec'],
        lanes.map((item) => [
          `L${item.lane}`,
          item.crew,
          Math.min(2000, Math.round(elapsedSec * 5.05 * item.speedFactor)),
          elapsedSec.toFixed(1),
        ])
      );
      return;
    }
    if (application.slug === 'sailmotion-ai') {
      downloadCsv(
        'sailmotion-ai-session.csv',
        ['WindSpeed', 'HeelAngleDeg', 'OptimalSailAngleDeg', 'BoatSpeed', 'StabilityPct'],
        [[windSpeed, heelAngle, sailMetrics.optimalSailAngle, sailMetrics.speed, sailMetrics.stability]]
      );
      return;
    }
    downloadCsv(
      'sailmotion-race-fleet-draw.csv',
      ['Sail', 'Skipper', 'Flight', 'Points'],
      fleetFlights.map((b) => [b.sail, b.skipper, b.flight, b.basePts + legIndex])
    );
  };

  const handlePrintSandboxReport = () => {
    triggerHaptic('tap');
    printFormattedReport(
      {
        title: `${application.name} — ${isFr ? 'Rapport de session' : 'Session Report'}`,
        subtitle: application.shortTagline,
        appTag: application.sport,
        sections:
          application.slug === 'rowmotion-ai'
            ? [
                {
                  heading: isFr ? 'Télémétrie Aviron' : 'Rowing Telemetry',
                  metrics: [
                    { label: s.rowAi.estPower, value: `${rowMetrics.powerW} W` },
                    { label: s.rowAi.estSpeed, value: `${rowMetrics.boatSpeedKmh} km/h` },
                    { label: s.rowAi.est2000m, value: rowMetrics.split2000m },
                  ],
                  note: rowMetrics.cue,
                },
              ]
            : application.slug === 'sailmotion-ai'
            ? [
                {
                  heading: isFr ? 'Télémétrie Voile ILCA' : 'ILCA Sailing Telemetry',
                  metrics: [
                    { label: s.sailAi.sailAngle, value: `${sailMetrics.optimalSailAngle}°` },
                    { label: s.sailAi.boatSpeed, value: `${sailMetrics.speed} ${speedUnit}` },
                    { label: s.sailAi.stability, value: `${sailMetrics.stability}%` },
                  ],
                  note: sailMetrics.cue,
                },
              ]
            : application.slug === 'basketmotion-ai'
            ? [
                {
                  heading: `Shot Chart (${basketFormat})`,
                  table: {
                    headers: ['Zone', 'Accuracy', 'Attempts'],
                    rows: s.basket.zones.map((z) => [
                      z.label,
                      `${BASKET_ZONE_STATS[basketFormat][z.id]?.pct ?? 0}%`,
                      BASKET_ZONE_STATS[basketFormat][z.id]?.attempts ?? 0,
                    ]),
                  },
                },
              ]
            : application.slug === 'rowmotion-race'
            ? [
                {
                  heading: '2000m Lane Draw & Timing',
                  table: {
                    headers: ['Lane', 'Crew', 'Distance'],
                    rows: lanes.map((item) => [
                      `L${item.lane}`,
                      item.crew,
                      `${Math.min(2000, Math.round(elapsedSec * 5.05 * item.speedFactor))}m`,
                    ]),
                  },
                },
              ]
            : [
                {
                  heading: 'ILCA Fleet Draw & Standings',
                  table: {
                    headers: ['Sail', 'Skipper', 'Flight', 'Points'],
                    rows: fleetFlights.map((b) => [
                      b.sail,
                      b.skipper,
                      b.flight,
                      b.basePts + legIndex,
                    ]),
                  },
                },
              ],
      },
      `${application.slug}-session-report.html`
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: application.accentHex }}
          >
            {s.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-1">
            {s.titlePrefix} {application.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={handlePrintSandboxReport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-slate-200 border border-white/15 rounded-lg bg-[#0D0E1B] hover:border-[#24D9FF]/50 hover:text-white cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#A96BFF]" aria-hidden="true" />
            <span>{isFr ? 'Rapport PDF' : 'Print Report'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/12 bg-[#0D0E1B] p-6 sm:p-8 space-y-6">
        {application.slug === 'basketmotion-ai' && renderBasketSandbox()}
        {application.slug === 'rowmotion-ai' && renderRowAiSandbox()}
        {application.slug === 'rowmotion-race' && renderRowRaceSandbox()}
        {application.slug === 'sailmotion-ai' && renderSailAiSandbox()}
        {application.slug === 'sailmotion-race' && renderSailRaceSandbox()}

        {/* Persist Session Locally to Leaderboard */}
        <div className="pt-5 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-xl">
            <input
              type="text"
              value={athleteName}
              onChange={(e) => setAthleteName(e.target.value)}
              placeholder={isFr ? 'Nom athlète / skipper' : 'Athlete / skipper name'}
              aria-label={isFr ? 'Nom athlète' : 'Athlete name'}
              className="px-3.5 py-2 text-xs text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF]"
            />
            <input
              type="text"
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              placeholder={isFr ? 'Club / académie' : 'Club / academy'}
              aria-label={isFr ? 'Club' : 'Club'}
              className="px-3.5 py-2 text-xs text-white placeholder:text-slate-500 bg-[#070710] border border-white/12 rounded-lg focus:outline-none focus:border-[#24D9FF]"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveSession}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white rounded-lg bg-[#8D3CFF] hover:bg-[#7A28F0] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {savedNotice
                ? isFr
                  ? 'Session enregistrée !'
                  : 'Saved to Leaderboard!'
                : isFr
                ? 'Enregistrer la session'
                : 'Save to Leaderboard'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
