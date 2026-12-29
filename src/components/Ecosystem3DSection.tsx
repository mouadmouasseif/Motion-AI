import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ArrowUpRight,
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedApplicationBySlug } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';
import {
  buildSceneById,
  FinishMode,
  SceneAssembly,
  SportSceneId,
} from './three/motionModels';
import {
  createStudioEnvironment,
  detectSoftwareWebGL,
  disposeSceneObject,
  scheduleSoftwareFrame,
} from './three/webglUtils';

interface Ecosystem3DSectionProps {
  onSelectApp: (slug: string) => void;
}

type CameraPresetId = 'perspective' | 'top' | 'side';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  perspective: { pos: [4.6, 2.75, 5.2], target: [0, 1.15, 0] },
  top: { pos: [0.01, 6.9, 0.85], target: [0, 0.85, 0] },
  side: { pos: [6.1, 1.55, 0.25], target: [0, 1.15, 0] },
};

const SCENE_TO_APPS: Record<SportSceneId, string[]> = {
  core: [],
  rowing: ['rowmotion-ai', 'rowmotion-race'],
  basketball: ['basketmotion-ai'],
  sailing: ['sailmotion-ai', 'sailmotion-race'],
};

export const Ecosystem3DSection: React.FC<Ecosystem3DSectionProps> = ({
  onSelectApp,
}) => {
  const { language, t } = useLanguage();

  const mountRef = useRef<HTMLDivElement>(null);
  const [activeScene, setActiveScene] = useState<SportSceneId>('core');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('perspective');
  const [finishMode, setFinishMode] = useState<FinishMode>('studio');
  const [isPlaying, setIsPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  // Refs consumed by the isolated Three.js loop so UI state never recreates WebGL
  const activeSceneRef = useRef<SportSceneId>(activeScene);
  const finishModeRef = useRef<FinishMode>(finishMode);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const presetGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.perspective.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.perspective.target),
  });
  const pulseImpulseRef = useRef<number>(0);

  useEffect(() => {
    activeSceneRef.current = activeScene;
  }, [activeScene]);

  useEffect(() => {
    finishModeRef.current = finishMode;
  }, [finishMode]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  const applyCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const p = CAMERA_PRESETS[presetId];
    presetGoalRef.current.pos.set(p.pos[0], p.pos[1], p.pos[2]);
    presetGoalRef.current.target.set(p.target[0], p.target[1], p.target[2]);
    presetGoalRef.current.active = true;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      const probe = document.createElement('canvas');
      const glProbe = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!glProbe) {
        setWebglError(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(renderer);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.outline = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070710);
    scene.fog = new THREE.FogExp2(0x070710, 0.042);

    const { envTexture, dispose: disposeEnv } = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.perspective.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.perspective.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotateSpeed = 0.9;
    controls.update();

    const cancelCameraFlight = () => {
      presetGoalRef.current.active = false;
    };
    controls.addEventListener('start', cancelCameraFlight);

    // 3-point warm/cool studio lighting + hemisphere + cyan/purple accents
    const hemiLight = new THREE.HemisphereLight(0x9ec5ff, 0x090a14, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5ea, 1.85);
    keyLight.position.set(5, 8, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x24d9ff, 3.2, 16, 1.5);
    cyanRim.position.set(-4.5, 3.2, -3.5);
    scene.add(cyanRim);

    const purpleFill = new THREE.PointLight(0x8d3cff, 3.0, 16, 1.5);
    purpleFill.position.set(4.2, 2.2, -3.8);
    scene.add(purpleFill);

    // Subtle spatial reference floor grid
    const gridHelper = new THREE.GridHelper(14, 28, 0x24d9ff, 0x1a1e38);
    gridHelper.position.y = -0.03;
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.24;
      });
    } else {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.24;
    }
    scene.add(gridHelper);

    // Active procedural assembly
    let currentAssembly: SceneAssembly | null = null;
    let mountedId: SportSceneId | null = null;
    let mountedWireframe: FinishMode | null = null;

    const mountSceneAssembly = (id: SportSceneId) => {
      if (currentAssembly) {
        scene.remove(currentAssembly.group);
        disposeSceneObject(currentAssembly.group);
        currentAssembly = null;
      }
      const next = buildSceneById(id);
      next.setFinishMode(finishModeRef.current);
      scene.add(next.group);
      currentAssembly = next;
      mountedId = id;
      mountedWireframe = finishModeRef.current;
    };

    mountSceneAssembly(activeSceneRef.current);

    // Interactive Raycaster on model tap/click
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6 || !currentAssembly) return;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(currentAssembly.group.children, true);
      if (hits.length > 0) {
        pulseImpulseRef.current = 1.0;
        triggerHaptic('tap');
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const resize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let rafId = 0;
    let cancelSoftLoop: (() => void) | null = null;
    const clock = new THREE.Clock();
    let simElapsed = 0;

    const renderTick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.1);

      if (mountedId !== activeSceneRef.current) {
        mountSceneAssembly(activeSceneRef.current);
        pulseImpulseRef.current = 0.6;
      }

      if (currentAssembly && mountedWireframe !== finishModeRef.current) {
        currentAssembly.setFinishMode(finishModeRef.current);
        mountedWireframe = finishModeRef.current;
      }

      if (!prefersReduced && isPlayingRef.current) {
        simElapsed += dt;
      }

      if (currentAssembly) {
        currentAssembly.update(simElapsed, dt);
        if (pulseImpulseRef.current > 0.001) {
          pulseImpulseRef.current = THREE.MathUtils.damp(
            pulseImpulseRef.current,
            0,
            6,
            dt
          );
          const s = 1 + Math.sin(pulseImpulseRef.current * Math.PI) * 0.05;
          currentAssembly.group.scale.setScalar(s);
        } else {
          currentAssembly.group.scale.setScalar(1);
        }
      }

      // Smoothly damped camera preset flight
      if (presetGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          presetGoalRef.current.pos.x,
          6,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          presetGoalRef.current.pos.y,
          6,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          presetGoalRef.current.pos.z,
          6,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          presetGoalRef.current.target.x,
          6,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          presetGoalRef.current.target.y,
          6,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          presetGoalRef.current.target.z,
          6,
          dt
        );

        if (
          camera.position.distanceTo(presetGoalRef.current.pos) < 0.03 &&
          controls.target.distanceTo(presetGoalRef.current.target) < 0.03
        ) {
          presetGoalRef.current.active = false;
        }
      }

      controls.autoRotate = !prefersReduced && autoOrbitRef.current && isPlayingRef.current;
      controls.update();

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      const gl = renderer.getContext();
      if (isSoftwareGl) {
        cancelSoftLoop = scheduleSoftwareFrame(gl, renderTick);
      } else {
        rafId = window.requestAnimationFrame(renderTick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      cancelSoftLoop = scheduleSoftwareFrame(renderer.getContext(), renderTick);
    } else {
      rafId = window.requestAnimationFrame(renderTick);
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cancelSoftLoop) cancelSoftLoop();
      controls.removeEventListener('start', cancelCameraFlight);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      resizeObserver.disconnect();
      disposeSceneObject(scene);
      disposeEnv();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const linkedApps = SCENE_TO_APPS[activeScene]
    .map((slug) => getLocalizedApplicationBySlug(slug, language))
    .filter((app): app is NonNullable<typeof app> => Boolean(app));

  const sceneTabs: { id: SportSceneId; label: string }[] = [
    { id: 'core', label: t.studio3d.scenes.core.tab },
    { id: 'rowing', label: t.studio3d.scenes.rowing.tab },
    { id: 'basketball', label: t.studio3d.scenes.basketball.tab },
    { id: 'sailing', label: t.studio3d.scenes.sailing.tab },
  ];

  const activeCopy = t.studio3d.scenes[activeScene];

  return (
    <section
      id="studio-3d"
      aria-label={t.studio3d.eyebrow}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.studio3d.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.studio3d.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {t.studio3d.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {sceneTabs.map((tab) => {
              const active = activeScene === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('select');
                    setActiveScene(tab.id);
                  }}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] ${
                    active
                      ? 'border-[#24D9FF]/60 bg-[#8D3CFF] text-white'
                      : 'border-white/12 bg-[#0D0E1B] text-slate-300 hover:text-white hover:border-white/25'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Interactive 3D Viewport Stage (Zero center occlusion, solid HUD surfaces) */}
        <div className="relative h-[500px] sm:h-[580px] rounded-2xl border border-white/12 bg-[#070710] overflow-hidden shadow-[0_24px_80px_-24px_rgba(36,217,255,0.18)]">
          {/* Isolated WebGL Mount */}
          {webglError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#0B0C18]">
              <Box className="w-10 h-10 text-[#24D9FF] mb-4" aria-hidden="true" />
              <p className="font-display text-2xl font-bold uppercase text-white">
                {t.studio3d.fallbackTitle}
              </p>
              <p className="mt-2 text-sm text-slate-400 max-w-md">
                {t.studio3d.fallbackBody}
              </p>
            </div>
          ) : (
            <div
              ref={mountRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            />
          )}

          {/* Top-Left Compact Info Chip (Solid fill, NO backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:max-w-sm z-10">
            <div className="pointer-events-auto rounded-xl border border-white/15 bg-[#0B0C18]/94 p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#24D9FF]">
                {activeCopy.kicker}
              </p>
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white mt-0.5">
                {activeCopy.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                {activeCopy.description}
              </p>

              {linkedApps.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                  {linkedApps.map((app) => (
                    <div key={app.id} className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectApp(app.slug)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white rounded-md border border-white/15 bg-[#121426] hover:border-[#24D9FF]/60 transition-colors cursor-pointer"
                      >
                        <span>{app.name}</span>
                        <ArrowUpRight className="w-3 h-3 text-[#24D9FF]" />
                      </button>
                      <a
                        href={app.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${app.name} live app`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-white/12 bg-[#070710] text-slate-300 hover:text-white hover:border-white/30 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Top-Right Compact Interaction Hint (Solid dark surface, no blur) */}
          <div className="pointer-events-none hidden md:block absolute top-4 right-4 z-10">
            <div className="rounded-lg border border-white/12 bg-[#0B0C18]/92 px-3 py-1.5 text-[11px] text-slate-300">
              {t.studio3d.orbitHint}
            </div>
          </div>

          {/* Collapsible Bottom Control Dock (Zero backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-col items-center">
            <div className="pointer-events-auto max-w-full rounded-xl border border-white/15 bg-[#0B0C18]/96 shadow-xl overflow-hidden">
              <div className="px-3 py-2 flex items-center justify-between gap-4 border-b border-white/10">
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                  <span>{t.studio3d.controlsLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setControlsOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white rounded border border-white/10 bg-[#121426] cursor-pointer"
                >
                  <span>
                    {controlsOpen
                      ? t.studio3d.hideControls
                      : t.studio3d.showControls}
                  </span>
                  {controlsOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {controlsOpen && (
                <div className="p-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  {/* Camera Presets */}
                  <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                    <Camera
                      className="w-3.5 h-3.5 text-slate-400 mr-1 hidden sm:inline"
                      aria-hidden="true"
                    />
                    {(['perspective', 'top', 'side'] as CameraPresetId[]).map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            triggerHaptic('soft');
                            applyCameraPreset(preset);
                          }}
                          className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                            cameraPreset === preset
                              ? 'bg-[#24D9FF] text-[#070710] font-semibold'
                              : 'bg-[#121426] text-slate-300 hover:text-white'
                          }`}
                        >
                          {t.studio3d.cameras[preset]}
                        </button>
                      )
                    )}
                  </div>

                  {/* Finish Mode (Cyber Studio / Wireframe / Skeleton Keypoints) */}
                  <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                    {(['studio', 'wireframe', 'skeleton'] as FinishMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          setFinishMode(mode);
                        }}
                        className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                          finishMode === mode
                            ? 'bg-[#8D3CFF] text-white font-semibold'
                            : 'bg-[#121426] text-slate-300 hover:text-white'
                        }`}
                      >
                        {t.studio3d.finishes[mode]}
                      </button>
                    ))}
                  </div>

                  {/* Motion & Orbit Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('soft');
                        setIsPlaying((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-white/12 bg-[#121426] text-slate-200 hover:text-white cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3 h-3 text-[#24D9FF]" />
                          <span>{t.studio3d.pauseMotion}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 text-[#24D9FF]" />
                          <span>{t.studio3d.playMotion}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('soft');
                        setAutoOrbit((prev) => !prev);
                      }}
                      className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                        autoOrbit
                          ? 'border-[#24D9FF]/50 bg-[#121426] text-[#24D9FF]'
                          : 'border-white/12 bg-[#121426] text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.studio3d.autoOrbit}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        applyCameraPreset('perspective');
                        setAutoOrbit(true);
                        setIsPlaying(true);
                      }}
                      aria-label={t.studio3d.resetView}
                      className="inline-flex items-center justify-center w-8 h-7 rounded-md border border-white/12 bg-[#121426] text-slate-300 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
