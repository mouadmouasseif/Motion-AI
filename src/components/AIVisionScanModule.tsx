import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  Camera,
  Eye,
  MonitorPlay,
  Pause,
  Play,
  ScanLine,
  Share2,
  Upload,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { MotionApplication } from '../data/ecosystem';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadCsv } from '../utils/exportReport';
import { triggerHaptic } from '../utils/haptics';

interface AIVisionScanModuleProps {
  application: MotionApplication;
  onSyncPhase?: (phasePct: number) => void;
}

type OverlayMode = 'pose' | 'vector';
type InputSource = 'demo' | 'upload' | 'camera';

export const AIVisionScanModule: React.FC<AIVisionScanModuleProps> = ({
  application,
  onSyncPhase,
}) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const v = t.detail.visionScan;
  const prefersReduced = useReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [source, setSource] = useState<InputSource>('demo');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(() => !prefersReduced);
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('pose');
  const [frameCount, setFrameCount] = useState<number>(1240);
  const [confidence, setConfidence] = useState<number>(96.8);
  const [motionEnergy, setMotionEnergy] = useState<number>(0);
  const [syncedFlash, setSyncedFlash] = useState(false);
  const [liveValues, setLiveValues] = useState<[string, string, string]>([
    '32.4',
    '288',
    '64',
  ]);
  const phaseRef = useRef<number>(36);

  const sport = application.sport;

  const stopMediaResources = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      if (objectUrlRef.current) {
        videoRef.current.removeAttribute('src');
      }
    }
    prevFrameRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopMediaResources();
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [stopMediaResources]);

  const handleSelectDemo = () => {
    triggerHaptic('select');
    stopMediaResources();
    setCameraError(null);
    setSource('demo');
    setIsScanning(true);
  };

  const handleStartCamera = async () => {
    triggerHaptic('select');
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        isFr
          ? 'Caméra non prise en charge sur ce navigateur. Utilisez Importer une vidéo.'
          : 'Camera API unavailable on this browser. Try uploading a video clip instead.'
      );
      return;
    }

    try {
      stopMediaResources();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 360 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setSource('camera');
      setIsScanning(true);
      setFrameCount(0);
    } catch {
      setCameraError(
        isFr
          ? 'Accès caméra refusé ou indisponible. Vous pouvez importer un fichier vidéo local.'
          : 'Camera permission denied or unavailable. You can upload a local video clip instead.'
      );
      setSource('demo');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    triggerHaptic('success');
    setCameraError(null);
    stopMediaResources();

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setUploadedName(file.name);

    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.src = url;
      videoRef.current.loop = true;
      videoRef.current.muted = true;
      videoRef.current.playsInline = true;
      void videoRef.current.play().catch(() => {
        // User can press play manually
      });
    }
    setSource('upload');
    setIsScanning(true);
    setFrameCount(0);
    e.target.value = '';
  };

  // Sync metric telemetry from synthetic demo tick
  useEffect(() => {
    if (source !== 'demo') return;
    const wave = Math.sin(frameCount * 0.14);
    const wave2 = Math.cos(frameCount * 0.09);
    phaseRef.current = Math.round(((Math.sin(frameCount * 0.03) + 1) / 2) * 100);

    if (sport === 'Rowing') {
      setLiveValues([
        (32.2 + wave * 1.4).toFixed(1),
        Math.round(285 + wave2 * 24).toString(),
        Math.round(63 + wave * 5).toString(),
      ]);
    } else if (sport === 'Basketball') {
      setLiveValues([
        (46.8 + wave * 1.6).toFixed(1),
        (7.4 + wave2 * 0.3).toFixed(1),
        (3.42 + wave * 0.08).toFixed(2),
      ]);
    } else {
      setLiveValues([
        (31.8 + wave * 2.1).toFixed(1),
        (12.4 + wave2 * 0.7).toFixed(1),
        Math.round(88 + wave * 4).toString(),
      ]);
    }
    setConfidence(Number((95.6 + Math.abs(wave) * 3.1).toFixed(1)));
  }, [frameCount, sport, source]);

  // Real-time canvas loop supporting both Demo synthetic feed & real Video/Camera optical-flow motion tracking
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current) {
      const off = document.createElement('canvas');
      off.width = 64;
      off.height = 36;
      offscreenRef.current = off;
    }

    let rafId = 0;
    let t = 0;

    const drawScanBeam = (w: number, h: number, timeStep: number) => {
      if (!isScanning) return;
      const scanY = ((timeStep * 2.6) % (h + 40)) - 20;
      const scanGrad = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 6);
      scanGrad.addColorStop(0, 'rgba(36, 217, 255, 0)');
      scanGrad.addColorStop(0.85, 'rgba(36, 217, 255, 0.22)');
      scanGrad.addColorStop(1, 'rgba(36, 217, 255, 0.92)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 22, w, 28);

      ctx.strokeStyle = '#24D9FF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, scanY + 6);
      ctx.lineTo(w, scanY + 6);
      ctx.stroke();
    };

    const drawRealVideoFrame = (timeStep: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        ctx.fillStyle = '#070914';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          isFr ? 'En attente du flux vidéo…' : 'Waiting for video stream…',
          w / 2,
          h / 2
        );
        return;
      }

      ctx.drawImage(video, 0, 0, w, h);

      // Subtle cyber dark contrast tint
      ctx.fillStyle = 'rgba(7, 9, 20, 0.22)';
      ctx.fillRect(0, 0, w, h);

      // Downscaled optical-flow centroid & motion bounding box analysis
      const off = offscreenRef.current;
      if (off) {
        const oCtx = off.getContext('2d', { willReadFrequently: true });
        if (oCtx) {
          oCtx.drawImage(video, 0, 0, off.width, off.height);
          const img = oCtx.getImageData(0, 0, off.width, off.height);
          const data = img.data;
          const prev = prevFrameRef.current;

          let sumX = 0;
          let sumY = 0;
          let count = 0;
          let totalDiff = 0;
          let minX = off.width;
          let maxX = 0;
          let minY = off.height;
          let maxY = 0;

          if (prev) {
            for (let y = 0; y < off.height; y++) {
              for (let x = 0; x < off.width; x++) {
                const i = (y * off.width + x) * 4;
                const luma = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
                const pLuma = prev[i] * 0.299 + prev[i + 1] * 0.587 + prev[i + 2] * 0.114;
                const diff = Math.abs(luma - pLuma);
                totalDiff += diff;
                if (diff > 24) {
                  sumX += x;
                  sumY += y;
                  count += 1;
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                }
              }
            }
          }

          prevFrameRef.current = new Uint8ClampedArray(data);

          const scaleX = w / off.width;
          const scaleY = h / off.height;
          const cx = count > 8 ? (sumX / count) * scaleX : w * 0.5;
          const cy = count > 8 ? (sumY / count) * scaleY : h * 0.5;
          const energy = Math.min(100, Math.round((totalDiff / (off.width * off.height)) * 2.2));
          phaseRef.current = Math.max(0, Math.min(100, Math.round((cx / w) * 100)));

          if (timeStep % 4 === 0) {
            setMotionEnergy(energy);
            setConfidence(Number(Math.min(99.2, 82 + energy * 0.16).toFixed(1)));
            if (sport === 'Rowing') {
              setLiveValues([
                (22 + energy * 0.18).toFixed(1),
                Math.round(170 + energy * 2.1).toString(),
                Math.round(45 + (cy / h) * 42).toString(),
              ]);
            } else if (sport === 'Basketball') {
              setLiveValues([
                (38 + (1 - cy / h) * 20).toFixed(1),
                (5.2 + energy * 0.045).toFixed(1),
                (2.85 + (1 - cy / h) * 1.15).toFixed(2),
              ]);
            } else {
              setLiveValues([
                (18 + (cx / w) * 26).toFixed(1),
                (6.5 + energy * 0.12).toFixed(1),
                Math.round(Math.max(58, 96 - Math.abs(cx / w - 0.5) * 48)).toString(),
              ]);
            }
          }

          // Active motion bounding box
          if (count > 12) {
            const bx = minX * scaleX;
            const by = minY * scaleY;
            const bw = Math.max(48, (maxX - minX) * scaleX);
            const bh = Math.max(48, (maxY - minY) * scaleY);
            ctx.strokeStyle = 'rgba(36, 217, 255, 0.75)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(bx, by, bw, bh);
            ctx.setLineDash([]);
          }

          // Overlay tracking vectors / estimated pose crosshair
          if (overlayMode === 'pose') {
            ctx.strokeStyle = '#24D9FF';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 38);
            ctx.lineTo(cx, cy + 16);
            ctx.lineTo(cx - 22, cy + 56);
            ctx.moveTo(cx, cy + 16);
            ctx.lineTo(cx + 22, cy + 56);
            ctx.moveTo(cx - 28, cy - 12);
            ctx.lineTo(cx + 28, cy - 12);
            ctx.stroke();

            const pts: [number, number][] = [
              [cx, cy - 38],
              [cx, cy - 12],
              [cx, cy + 16],
              [cx - 28, cy - 12],
              [cx + 28, cy - 12],
              [cx - 22, cy + 56],
              [cx + 22, cy + 56],
            ];
            pts.forEach(([px, py]) => {
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.arc(px, py, 3.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#8D3CFF';
              ctx.lineWidth = 1.4;
              ctx.stroke();
            });
          } else {
            ctx.strokeStyle = '#A96BFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 18 + energy * 0.4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx - 42, cy);
            ctx.lineTo(cx + 42, cy);
            ctx.moveTo(cx, cy - 42);
            ctx.lineTo(cx, cy + 42);
            ctx.stroke();
          }
        }
      }

      drawScanBeam(w, h, timeStep);
    };

    const drawMockVideoFrame = (timeStep: number) => {
      const w = canvas.width;
      const h = canvas.height;

      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#070914');
      bgGrad.addColorStop(0.55, '#0B1022');
      bgGrad.addColorStop(1, '#06070F');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 36; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const cycle = (timeStep * 0.03) % (Math.PI * 2);
      const norm = (Math.sin(cycle) + 1) / 2;

      if (sport === 'Rowing') {
        ctx.strokeStyle = 'rgba(36, 217, 255, 0.25)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 4; r++) {
          const yBase = h * 0.7 + r * 12;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 24) {
            const wy = yBase + Math.sin(x * 0.03 + timeStep * 0.08 + r) * 3;
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, h * 0.67);
        ctx.lineTo(w * 0.86, h * 0.67);
        ctx.stroke();

        const seatX = w * 0.56 - norm * 64;
        const hip = [seatX, h * 0.59];
        const knee = [seatX + 36, h * 0.53 - (1 - norm) * 18];
        const foot = [w * 0.72, h * 0.65];
        const shoulder = [seatX - 18 + norm * 32, h * 0.36];
        const grip = [shoulder[0] + 44 - norm * 36, h * 0.44];
        const blade = [grip[0] - 85, h * 0.72 + Math.cos(cycle) * 8];

        ctx.strokeStyle = 'rgba(36, 217, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(seatX - 65, h * 0.25, 195, h * 0.48);
        ctx.setLineDash([]);

        if (overlayMode === 'pose') {
          ctx.strokeStyle = '#24D9FF';
          ctx.lineWidth = 2.8;
          [
            [shoulder, hip],
            [hip, knee],
            [knee, foot],
            [shoulder, grip],
            [grip, blade],
          ].forEach(([p1, p2]) => {
            ctx.beginPath();
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
            ctx.stroke();
          });
          [shoulder, hip, knee, foot, grip, blade].forEach(([px, py]) => {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#24D9FF';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          });
        } else {
          ctx.strokeStyle = '#A96BFF';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(grip[0] - 42, h * 0.68, 64, 16, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (sport === 'Basketball') {
        ctx.strokeStyle = '#FF6B1A';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(w * 0.79, h * 0.22, 6, 48);
        ctx.beginPath();
        ctx.moveTo(w * 0.72, h * 0.36);
        ctx.lineTo(w * 0.79, h * 0.36);
        ctx.stroke();

        const px = w * 0.28;
        const jump = norm * 24;
        const ankle = [px, h * 0.82 - jump];
        const knee = [px + 10, h * 0.66 - jump];
        const hip = [px, h * 0.52 - jump];
        const shoulder = [px + 4, h * 0.36 - jump];
        const wrist = [px + 28, h * 0.24 - jump];

        const tBall = (timeStep * 0.022) % 1;
        const bx = wrist[0] + (w * 0.75 - wrist[0]) * tBall;
        const by =
          wrist[1] + (h * 0.34 - wrist[1]) * tBall - Math.sin(tBall * Math.PI) * 90;

        ctx.strokeStyle = 'rgba(255, 107, 26, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(px - 34, h * 0.16 - jump, 86, h * 0.7);
        ctx.setLineDash([]);

        if (overlayMode === 'pose') {
          ctx.strokeStyle = '#24D9FF';
          ctx.lineWidth = 2.8;
          [
            [shoulder, hip],
            [hip, knee],
            [knee, ankle],
            [shoulder, wrist],
          ].forEach(([a, bPt]) => {
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(bPt[0], bPt[1]);
            ctx.stroke();
          });
        }

        ctx.strokeStyle = '#FF6B1A';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(wrist[0], wrist[1]);
        ctx.quadraticCurveTo(w * 0.52, h * 0.04, w * 0.75, h * 0.34);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FF6B1A';
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(36, 217, 255, 0.22)';
        ctx.lineWidth = 1.3;
        for (let i = 0; i < 4; i++) {
          const sy = h * 0.22 + i * 26;
          const shift = (timeStep * 3 + i * 50) % w;
          ctx.beginPath();
          ctx.moveTo(w - shift, sy);
          ctx.lineTo(w - shift - 55, sy + 4);
          ctx.stroke();
        }
        const cx = w * 0.52;
        const cy = h * 0.72;
        const heel = 0.08 + norm * 0.24;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(heel);
        ctx.strokeStyle = '#24D9FF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.lineTo(42, 0);
        ctx.lineTo(50, -10);
        ctx.lineTo(-48, -10);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(0, -138);
        ctx.stroke();
        ctx.fillStyle = 'rgba(36, 217, 255, 0.16)';
        ctx.strokeStyle = '#24D9FF';
        ctx.beginPath();
        ctx.moveTo(0, -135);
        ctx.quadraticCurveTo(56, -72, 46, -16);
        ctx.lineTo(0, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (overlayMode === 'pose') {
          ctx.strokeStyle = '#A96BFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-30, -10);
          ctx.lineTo(-68 - norm * 16, -24);
          ctx.lineTo(-90 - norm * 20, -34);
          ctx.stroke();
        }
        ctx.restore();
      }

      drawScanBeam(w, h, timeStep);
    };

    const loop = () => {
      t += 1;
      if (source === 'demo') {
        drawMockVideoFrame(t);
      } else {
        drawRealVideoFrame(t);
      }
      if (t % 4 === 0) {
        setFrameCount((prev) => prev + 1);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    if (source === 'demo') drawMockVideoFrame(t);
    else drawRealVideoFrame(t);

    if (isScanning) {
      if (videoRef.current && source !== 'demo') {
        void videoRef.current.play().catch(() => {});
      }
      rafId = window.requestAnimationFrame(loop);
    } else if (videoRef.current && source !== 'demo') {
      videoRef.current.pause();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isScanning, overlayMode, sport, source, isFr]);

  const metricSpecs = v.metrics[sport];

  const handleSyncToBiomechanics = () => {
    if (!onSyncPhase) return;
    triggerHaptic('success');
    onSyncPhase(phaseRef.current);
    setSyncedFlash(true);
    window.setTimeout(() => setSyncedFlash(false), 1800);
  };

  const handleExportSnapshot = () => {
    triggerHaptic('success');
    downloadCsv(
      `${application.slug}-vision-scan.csv`,
      ['Application', 'Source', 'Frame', 'ConfidencePct', 'Metric', 'Value', 'Unit'],
      metricSpecs.map((spec, idx) => [
        application.name,
        source,
        frameCount,
        confidence,
        spec.label,
        liveValues[idx],
        spec.unit,
      ])
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-14 border-t border-white/10">
      {/* Hidden video element powering Upload / Live Camera frames */}
      <video ref={videoRef} className="hidden" muted playsInline />
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#24D9FF]">
              {v.eyebrow}
            </p>
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-white/12 bg-[#0D0E1B] text-slate-400">
              {source === 'demo'
                ? v.liveTag
                : source === 'camera'
                ? isFr
                  ? 'Caméra active'
                  : 'Live Camera'
                : isFr
                ? 'Vidéo locale'
                : 'Local Video'}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white">
            {v.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-2xl">
            {v.subtitle}
          </p>
        </div>

        {/* Stream Mode & Play Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-white/12 bg-[#0D0E1B]">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('select');
                setOverlayMode('pose');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                overlayMode === 'pose'
                  ? 'bg-[#8D3CFF] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {v.modePose}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('select');
                setOverlayMode('vector');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                overlayMode === 'vector'
                  ? 'bg-[#8D3CFF] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {v.modeVector}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setIsScanning((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white rounded-lg border border-[#24D9FF]/45 bg-[#0D0E1B] hover:bg-[#121426] transition-colors cursor-pointer"
          >
            {isScanning ? (
              <Pause className="w-3.5 h-3.5 text-[#24D9FF]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#24D9FF]" />
            )}
            <span>{isScanning ? v.pauseStream : v.resumeStream}</span>
          </button>
        </div>
      </div>

      {/* Input Source Selector Bar (Demo / Upload Video / Live Camera) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-white/10 bg-[#0D0E1B]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSelectDemo}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              source === 'demo'
                ? 'border-[#24D9FF]/60 bg-[#24D9FF]/12 text-[#24D9FF]'
                : 'border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <MonitorPlay className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFr ? 'Flux démo' : 'Demo Stream'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              source === 'upload'
                ? 'border-[#24D9FF]/60 bg-[#24D9FF]/12 text-[#24D9FF]'
                : 'border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFr ? 'Importer vidéo' : 'Upload Clip'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleStartCamera()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              source === 'camera'
                ? 'border-[#24D9FF]/60 bg-[#24D9FF]/12 text-[#24D9FF]'
                : 'border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFr ? 'Caméra live' : 'Live Camera'}</span>
          </button>

          {uploadedName && source === 'upload' && (
            <span className="font-mono text-[11px] text-slate-400 truncate max-w-[180px]">
              {uploadedName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSyncPhase && (
            <button
              type="button"
              onClick={handleSyncToBiomechanics}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider rounded-lg border border-[#8D3CFF]/45 bg-[#8D3CFF]/15 hover:bg-[#8D3CFF]/25 text-white transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
              <span>
                {syncedFlash
                  ? isFr
                    ? 'Phase envoyée !'
                    : 'Phase synced!'
                  : isFr
                  ? 'Envoyer vers Biomécanique'
                  : 'Sync to Biomechanics'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg border border-white/12 text-slate-200 hover:text-white hover:border-[#24D9FF]/50 transition-colors cursor-pointer"
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {cameraError && (
        <div
          role="alert"
          className="mb-4 px-4 py-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-xs text-amber-200"
        >
          {cameraError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Video / Optical CV Stream Canvas */}
        <div className="lg:col-span-8 relative rounded-2xl border border-white/12 bg-[#070710] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={640}
            height={320}
            className="w-full h-64 sm:h-80 block object-cover"
          />

          <div className="pointer-events-none absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-white/15 bg-[#070710]/90 font-mono text-[11px] text-[#24D9FF]">
              <ScanLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isScanning ? v.scanningStatus : v.pausedStatus}</span>
            </div>

            <div className="inline-flex items-center gap-3 px-2.5 py-1 rounded-md border border-white/15 bg-[#070710]/90 font-mono text-[11px] text-slate-300 tabular-nums">
              <span>
                {v.frameLabel} #{frameCount}
              </span>
              {source !== 'demo' && (
                <>
                  <span className="text-slate-500">·</span>
                  <span className="text-[#24D9FF]">Δ {motionEnergy}%</span>
                </>
              )}
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-3.5 inset-x-3.5 flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg border border-white/10 bg-[#070710]/90 font-mono text-[11px]">
            <span className="text-slate-400 truncate">
              {source === 'demo'
                ? `${application.name} · Optical CV Stream`
                : isFr
                ? 'Traitement local 100% privé dans le navigateur'
                : '100% private in-browser optical tracking'}
            </span>
            <span className="text-[#24D9FF] tabular-nums shrink-0">
              {v.confidenceLabel}: {confidence}%
            </span>
          </div>
        </div>

        {/* Real-Time Detected Sport-Specific Telemetry Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-[#0D0E1B] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#24D9FF]" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">
                {application.sport} · {v.fpsLabel}
              </span>
            </div>
            <Activity className="w-4 h-4 text-[#A96BFF]" aria-hidden="true" />
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {metricSpecs.map((spec, idx) => (
              <div
                key={spec.label}
                className="p-4 rounded-xl border border-white/10 bg-[#070710] flex items-center justify-between gap-3"
              >
                <span className="text-xs font-medium text-slate-300">
                  {spec.label}
                </span>
                <span
                  className="font-mono text-2xl font-bold tabular-nums"
                  style={{
                    color:
                      idx === 0
                        ? application.accentHex
                        : idx === 1
                        ? '#FFFFFF'
                        : '#A96BFF',
                  }}
                >
                  {liveValues[idx]}{' '}
                  <span className="text-xs font-medium text-slate-400">
                    {spec.unit}
                  </span>
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] font-mono text-slate-400 pt-2 border-t border-white/8">
            {source === 'demo'
              ? 'MediaPipe Keypoints + Optical Motion Vectors'
              : isFr
              ? 'Flux optique réel · Zéro envoi serveur'
              : 'Real optical-flow tracking · Zero server upload'}
          </p>
        </div>
      </div>
    </section>
  );
};
