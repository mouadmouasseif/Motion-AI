import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Activity,
  ArrowUpRight,
  Box,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  ExternalLink,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Vibrate,
  VibrateOff,
  Waves,
  Wifi,
} from 'lucide-react';
import {
  ECOSYSTEM_SENSOR_NODES,
  EcosystemSensorNode,
} from '../data/sensorNodes';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedApplicationBySlug } from '../i18n/translations';
import {
  isHapticsEnabled,
  setHapticsEnabled,
  triggerHaptic,
} from '../utils/haptics';
import {
  buildSceneById,
  FinishMode,
  SceneAssembly,
  SportSceneId,
} from './three/motionModels';
import {
  getNominalFrequencyHz,
  OscillationTelemetryChart,
  TelemetrySample,
} from './three/OscillationTelemetryChart';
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
type SensorTestState = 'idle' | 'testing' | 'verified';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  perspective: { pos: [4.8, 3.05, 6.2], target: [0, 1.32, 0] },
  top: { pos: [0.01, 7.9, 1.05], target: [0, 1.0, 0] },
  side: { pos: [6.8, 1.75, 0.35], target: [0, 1.32, 0] },
};

const ORBIT_SPEEDS = [
  { label: '0.5×', value: 0.45 },
  { label: '1×', value: 0.9 },
  { label: '2×', value: 1.9 },
] as const;

interface BeaconRuntime {
  slug: string;
  data: EcosystemSensorNode;
  root: THREE.Group;
  orb: THREE.Mesh;
  ring: THREE.Mesh;
  halo: THREE.Mesh;
  stem: THREE.Mesh;
  pulseRing: THREE.Mesh;
  hitMesh: THREE.Mesh;
  pulseProgress: number;
  pulseActive: boolean;
}

export const Ecosystem3DSection: React.FC<Ecosystem3DSectionProps> = ({
  onSelectApp,
}) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';

  const mountRef = useRef<HTMLDivElement>(null);
  const [activeScene, setActiveScene] = useState<SportSceneId>('core');
  const [selectedNodeSlug, setSelectedNodeSlug] = useState<string>('rowmotion-ai');
  const [hoveredNodeSlug, setHoveredNodeSlug] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('perspective');
  const [finishMode, setFinishMode] = useState<FinishMode>('studio');
  const [isPlaying, setIsPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [orbitSpeedIdx, setOrbitSpeedIdx] = useState<number>(1);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [hapticsOn, setHapticsOn] = useState<boolean>(() => isHapticsEnabled());
  const [mobileChartOpen, setMobileChartOpen] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const supportsVibrate = useMemo(
    () =>
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function',
    []
  );

  // Live telemetry & diagnostic test state per sensor node
  const [sampleTick, setSampleTick] = useState(0);
  const [testStates, setTestStates] = useState<Record<string, SensorTestState>>({});
  const [lastPingMs, setLastPingMs] = useState<Record<string, number>>({});
  const testTimersRef = useRef<number[]>([]);
  const pulseExcitationRef = useRef<Record<string, number>>({});
  const oscClockRef = useRef<number>(20);

  const buildOscSample = useCallback(
    (step: number, speedIdx: number, selectedSlug: string): TelemetrySample => {
      const speedFactor = 0.8 + speedIdx * 0.22;
      const sample: TelemetrySample = {
        t: `${String(step % 60).padStart(2, '0')}s`,
      };
      ECOSYSTEM_SENSOR_NODES.forEach((node, idx) => {
        const nominal = getNominalFrequencyHz(node);
        const resonance = node.slug === selectedSlug ? 0.14 : 0;
        const excitation = pulseExcitationRef.current[node.slug] ?? 0;
        if (excitation > 0.01) {
          pulseExcitationRef.current[node.slug] = excitation * 0.72;
        } else {
          pulseExcitationRef.current[node.slug] = 0;
        }
        const harmonic =
          Math.sin(step * 0.55 + idx * 1.35) * 0.24 +
          Math.cos(step * 0.28 + idx * 0.9) * 0.11;
        const hz = Math.max(0.55, nominal * speedFactor + resonance + harmonic + excitation);
        sample[node.slug] = Number(hz.toFixed(2));
      });
      return sample;
    },
    []
  );

  const [oscSamples, setOscSamples] = useState<TelemetrySample[]>(() => {
    const initial: TelemetrySample[] = [];
    for (let i = 0; i < 20; i++) {
      const sample: TelemetrySample = {
        t: `${String(i).padStart(2, '0')}s`,
      };
      ECOSYSTEM_SENSOR_NODES.forEach((node, idx) => {
        const nominal = getNominalFrequencyHz(node);
        const resonance = node.slug === 'rowmotion-ai' ? 0.14 : 0;
        const harmonic =
          Math.sin(i * 0.55 + idx * 1.35) * 0.24 +
          Math.cos(i * 0.28 + idx * 0.9) * 0.11;
        sample[node.slug] = Number(Math.max(0.55, nominal * 1.02 + resonance + harmonic).toFixed(2));
      });
      initial.push(sample);
    }
    return initial;
  });

  // Refs consumed by the isolated Three.js render loop
  const activeSceneRef = useRef<SportSceneId>(activeScene);
  const selectedNodeSlugRef = useRef<string>(selectedNodeSlug);
  const finishModeRef = useRef<FinishMode>(finishMode);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const orbitSpeedRef = useRef<number>(ORBIT_SPEEDS[orbitSpeedIdx].value);
  const pulseImpulseRef = useRef<number>(0);
  const nodePulseRequestRef = useRef<string | null>(null);
  const rotateDeltaRef = useRef<number>(0);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const presetGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.perspective.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.perspective.target),
  });

  useEffect(() => {
    activeSceneRef.current = activeScene;
  }, [activeScene]);

  useEffect(() => {
    selectedNodeSlugRef.current = selectedNodeSlug;
  }, [selectedNodeSlug]);

  useEffect(() => {
    finishModeRef.current = finishMode;
  }, [finishMode]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    orbitSpeedRef.current = ORBIT_SPEEDS[orbitSpeedIdx].value;
  }, [orbitSpeedIdx]);

  // Clear pending diagnostic timeouts on unmount
  useEffect(() => {
    return () => {
      testTimersRef.current.forEach((id) => window.clearTimeout(id));
      testTimersRef.current = [];
    };
  }, []);

  // Periodic telemetry stream ticker for live sparkline & sensor metrics
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setSampleTick((prev) => prev + 1);
    }, 650);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  // High-frequency oscillation telemetry sampler for live Recharts overlay
  useEffect(() => {
    if (!isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const interval = window.setInterval(() => {
      const nextStep = oscClockRef.current++;
      const nextSample = buildOscSample(
        nextStep,
        orbitSpeedIdx,
        selectedNodeSlugRef.current
      );
      setOscSamples((prev) => [...prev.slice(-23), nextSample]);
    }, 340);
    return () => window.clearInterval(interval);
  }, [buildOscSample, isPlaying, orbitSpeedIdx]);

  const activeNode = useMemo(
    () =>
      ECOSYSTEM_SENSOR_NODES.find((n) => n.slug === selectedNodeSlug) ??
      ECOSYSTEM_SENSOR_NODES[0],
    [selectedNodeSlug]
  );

  const activeApp = useMemo(
    () => getLocalizedApplicationBySlug(activeNode.slug, language),
    [activeNode.slug, language]
  );

  const applyCameraPreset = useCallback((presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const p = CAMERA_PRESETS[presetId];
    presetGoalRef.current.pos.set(p.pos[0], p.pos[1], p.pos[2]);
    presetGoalRef.current.target.set(p.target[0], p.target[1], p.target[2]);
    presetGoalRef.current.active = true;
  }, []);

  const focusCameraOnNode = useCallback(
    (node: EcosystemSensorNode, sceneOverride?: SportSceneId) => {
      const targetScene = sceneOverride ?? activeSceneRef.current;
      const isCore = targetScene === 'core';
      const anchor = isCore ? node.corePosition : node.sportPosition;
      const camPos = isCore ? node.coreCameraPos : node.sportCameraPos;
      presetGoalRef.current.pos.set(camPos[0], camPos[1], camPos[2]);
      presetGoalRef.current.target.set(anchor[0] * 0.45, anchor[1] * 0.85, anchor[2] * 0.45);
      presetGoalRef.current.active = true;
    },
    []
  );

  const triggerRotateStep = useCallback((angleRad: number) => {
    triggerHaptic('rotate');
    setAutoOrbit(false);
    rotateDeltaRef.current += angleRad;
  }, []);

  const handleSelectSensorNode = useCallback(
    (node: EcosystemSensorNode, options?: { switchScene?: boolean; focus?: boolean; pulse?: boolean }) => {
      triggerHaptic('select');
      setSelectedNodeSlug(node.slug);
      setInspectorOpen(true);

      let nextScene = activeSceneRef.current;
      if (options?.switchScene && nextScene !== 'core' && nextScene !== node.sportScene) {
        nextScene = node.sportScene;
        setActiveScene(nextScene);
      }

      if (options?.focus !== false) {
        setAutoOrbit(false);
        focusCameraOnNode(node, nextScene);
      }
      if (options?.pulse !== false) {
        nodePulseRequestRef.current = node.slug;
        pulseExcitationRef.current[node.slug] = 0.65;
      }
    },
    [focusCameraOnNode]
  );

  const handleTestSensor = useCallback(
    (node: EcosystemSensorNode) => {
      triggerHaptic('pulse');
      setSelectedNodeSlug(node.slug);
      setInspectorOpen(true);
      setTestStates((prev) => ({ ...prev, [node.slug]: 'testing' }));
      nodePulseRequestRef.current = node.slug;
      pulseImpulseRef.current = 0.8;
      pulseExcitationRef.current[node.slug] = 1.25;

      const timerId = window.setTimeout(() => {
        const latencyMetric = node.metrics.find((m) => m.id === 'latency');
        const measured = Math.max(
          8,
          Math.round((latencyMetric?.base ?? 18) + (Math.random() - 0.5) * 6)
        );
        setLastPingMs((prev) => ({ ...prev, [node.slug]: measured }));
        setTestStates((prev) => ({ ...prev, [node.slug]: 'verified' }));
        triggerHaptic('success');
      }, 850);
      testTimersRef.current.push(timerId);
    },
    []
  );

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
    renderer.toneMappingExposure = 1.14;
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
    scene.fog = new THREE.FogExp2(0x070710, 0.04);

    const { envTexture, dispose: disposeEnv } = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.perspective.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.perspective.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.autoRotateSpeed = orbitSpeedRef.current;
    controls.update();
    controlsRef.current = controls;

    let isUserDragging = false;
    let lastDetentTheta = Math.atan2(
      camera.position.x - controls.target.x,
      camera.position.z - controls.target.z
    );
    let lastDetentTime = 0;

    const cancelCameraFlight = () => {
      presetGoalRef.current.active = false;
      isUserDragging = true;
      lastDetentTheta = Math.atan2(
        camera.position.x - controls.target.x,
        camera.position.z - controls.target.z
      );
      triggerHaptic('soft');
    };
    const onOrbitEnd = () => {
      isUserDragging = false;
      triggerHaptic('hover');
    };
    const onOrbitChange = () => {
      if (!isUserDragging) return;
      const now = performance.now();
      if (now - lastDetentTime < 110) return;
      const theta = Math.atan2(
        camera.position.x - controls.target.x,
        camera.position.z - controls.target.z
      );
      const delta = Math.abs(Math.atan2(Math.sin(theta - lastDetentTheta), Math.cos(theta - lastDetentTheta)));
      if (delta >= Math.PI / 6) {
        lastDetentTheta = theta;
        lastDetentTime = now;
        triggerHaptic('hover');
      }
    };
    controls.addEventListener('start', cancelCameraFlight);
    controls.addEventListener('end', onOrbitEnd);
    controls.addEventListener('change', onOrbitChange);

    // 3-point studio lighting + cyan/purple rims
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

    // --- 5 Composite Interactive 3D Sensor Beacons ---
    const sensorLayer = new THREE.Group();
    sensorLayer.name = 'sensor-nodes-layer';
    scene.add(sensorLayer);

    const orbGeo = new THREE.SphereGeometry(0.11, 18, 18);
    const ringGeo = new THREE.TorusGeometry(0.19, 0.016, 10, 32);
    const haloGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const stemGeo = new THREE.CylinderGeometry(0.012, 0.02, 1, 8);
    const pulseGeo = new THREE.RingGeometry(0.16, 0.23, 36);
    const hitGeo = new THREE.SphereGeometry(0.36, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const beacons: BeaconRuntime[] = ECOSYSTEM_SENSOR_NODES.map((node) => {
      const root = new THREE.Group();
      root.userData = { sensorSlug: node.slug };

      const orbMat = new THREE.MeshStandardMaterial({
        color: node.colorInt,
        emissive: node.colorInt,
        emissiveIntensity: 1.1,
        roughness: 0.15,
        metalness: 0.4,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.userData = { sensorSlug: node.slug };
      root.add(orb);

      const ringMat = new THREE.MeshBasicMaterial({
        color: node.colorInt,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.6;
      root.add(ring);

      const haloMat = new THREE.MeshBasicMaterial({
        color: node.colorInt,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      root.add(halo);

      const stemMat = new THREE.MeshBasicMaterial({
        color: node.colorInt,
        transparent: true,
        opacity: 0.32,
      });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      root.add(stem);

      const pulseMat = new THREE.MeshBasicMaterial({
        color: node.colorInt,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
      pulseRing.rotation.x = -Math.PI / 2;
      root.add(pulseRing);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { sensorSlug: node.slug };
      root.add(hitMesh);

      sensorLayer.add(root);

      return {
        slug: node.slug,
        data: node,
        root,
        orb,
        ring,
        halo,
        stem,
        pulseRing,
        hitMesh,
        pulseProgress: 0,
        pulseActive: false,
      };
    });

    const hitTargets = beacons.map((b) => b.hitMesh);

    const syncBeaconAnchors = (sceneId: SportSceneId) => {
      beacons.forEach((b) => {
        const visible = sceneId === 'core' || b.data.sportScene === sceneId;
        b.root.visible = visible;
        const pos = sceneId === 'core' ? b.data.corePosition : b.data.sportPosition;
        b.root.position.set(pos[0], pos[1], pos[2]);
        // Anchor vertical stem down toward plinth plane
        const stemHeight = Math.max(0.2, pos[1] - 0.04);
        b.stem.scale.set(1, stemHeight, 1);
        b.stem.position.y = -stemHeight / 2;
      });
    };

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
      syncBeaconAnchors(id);
    };

    mountSceneAssembly(activeSceneRef.current);

    // Interactive Raycaster for 3D Sensor Nodes + Model tap pulse
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let hoveredSlugLocal: string | null = null;

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickSensorNode = (): string | null => {
      const visibleHits = hitTargets.filter((mesh) => mesh.parent?.visible);
      const hits = raycaster.intersectObjects(visibleHits, false);
      if (hits.length === 0) return null;
      const slug = hits[0].object.userData?.sensorSlug;
      return typeof slug === 'string' ? slug : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const slug = pickSensorNode();
      if (slug !== hoveredSlugLocal) {
        hoveredSlugLocal = slug;
        canvas.style.cursor = slug ? 'pointer' : 'grab';
        setHoveredNodeSlug(slug);
        if (slug) {
          triggerHaptic('hover');
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6 || !currentAssembly) return;
      updatePointerNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);

      const hitSlug = pickSensorNode();
      if (hitSlug) {
        const node = ECOSYSTEM_SENSOR_NODES.find((n) => n.slug === hitSlug);
        if (node) {
          setSelectedNodeSlug(hitSlug);
          setInspectorOpen(true);
          nodePulseRequestRef.current = hitSlug;
          pulseExcitationRef.current[hitSlug] = 0.9;
          setAutoOrbit(false);
          const isCore = activeSceneRef.current === 'core';
          const anchor = isCore ? node.corePosition : node.sportPosition;
          const camPos = isCore ? node.coreCameraPos : node.sportCameraPos;
          presetGoalRef.current.pos.set(camPos[0], camPos[1], camPos[2]);
          presetGoalRef.current.target.set(
            anchor[0] * 0.45,
            anchor[1] * 0.85,
            anchor[2] * 0.45
          );
          presetGoalRef.current.active = true;
          triggerHaptic('select');
          return;
        }
      }

      const hits = raycaster.intersectObjects(currentAssembly.group.children, true);
      if (hits.length > 0) {
        pulseImpulseRef.current = 1.0;
        triggerHaptic('tap');
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const resize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 560;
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
    const offsetVec = new THREE.Vector3();
    const spherical = new THREE.Spherical();

    const renderTick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.1);

      if (mountedId !== activeSceneRef.current) {
        mountSceneAssembly(activeSceneRef.current);
        pulseImpulseRef.current = 0.5;
      }

      if (currentAssembly && mountedWireframe !== finishModeRef.current) {
        currentAssembly.setFinishMode(finishModeRef.current);
        mountedWireframe = finishModeRef.current;
      }

      if (!prefersReduced && isPlayingRef.current) {
        simElapsed += dt;
      }

      // Consume pending pulse request from UI or raycast
      if (nodePulseRequestRef.current) {
        const target = beacons.find((b) => b.slug === nodePulseRequestRef.current);
        if (target) {
          target.pulseActive = true;
          target.pulseProgress = 0;
        }
        nodePulseRequestRef.current = null;
      }

      // Consume incremental rotate left/right button step
      if (Math.abs(rotateDeltaRef.current) > 0.0005) {
        const step = rotateDeltaRef.current;
        rotateDeltaRef.current = 0;
        offsetVec.copy(camera.position).sub(controls.target);
        spherical.setFromVector3(offsetVec);
        spherical.theta += step;
        offsetVec.setFromSpherical(spherical);
        presetGoalRef.current.pos.copy(controls.target).add(offsetVec);
        presetGoalRef.current.target.copy(controls.target);
        presetGoalRef.current.active = true;
      }

      // Animate active sport model
      if (currentAssembly) {
        currentAssembly.update(simElapsed, dt);
        if (pulseImpulseRef.current > 0.001) {
          pulseImpulseRef.current = THREE.MathUtils.damp(
            pulseImpulseRef.current,
            0,
            6,
            dt
          );
          const s = 1 + Math.sin(pulseImpulseRef.current * Math.PI) * 0.045;
          currentAssembly.group.scale.setScalar(s);
        } else {
          currentAssembly.group.scale.setScalar(1);
        }
      }

      // Animate 3D sensor beacons & expanding diagnostic sonar pulse rings
      beacons.forEach((b, idx) => {
        if (!b.root.visible) return;
        const isSelected = b.slug === selectedNodeSlugRef.current;
        const isHovered = b.slug === hoveredSlugLocal;
        const targetScale = isSelected ? 1.32 : isHovered ? 1.18 : 1.0;

        b.orb.scale.x = THREE.MathUtils.damp(b.orb.scale.x, targetScale, 8, dt);
        b.orb.scale.y = b.orb.scale.x;
        b.orb.scale.z = b.orb.scale.x;

        const baseAnchor =
          activeSceneRef.current === 'core'
            ? b.data.corePosition
            : b.data.sportPosition;
        const bob = prefersReduced ? 0 : Math.sin(simElapsed * 2.1 + idx * 1.2) * 0.055;
        b.root.position.y = baseAnchor[1] + bob;

        b.ring.rotation.z = simElapsed * (isSelected ? 1.9 : 0.9) + idx;
        b.ring.rotation.x = Math.PI / 2.6 + Math.sin(simElapsed * 1.3 + idx) * 0.16;

        const haloMat = b.halo.material as THREE.MeshBasicMaterial;
        haloMat.opacity = isSelected
          ? 0.28 + Math.sin(simElapsed * 4.2) * 0.08
          : isHovered
            ? 0.24
            : 0.12;
        b.halo.scale.setScalar(isSelected ? 1.35 : isHovered ? 1.2 : 1.0);

        const pulseMat = b.pulseRing.material as THREE.MeshBasicMaterial;
        if (b.pulseActive) {
          b.pulseProgress += dt * 1.25;
          if (b.pulseProgress >= 1) {
            b.pulseActive = false;
            b.pulseProgress = 0;
            pulseMat.opacity = 0;
          } else {
            const eased = 1 - Math.pow(1 - b.pulseProgress, 3);
            b.pulseRing.scale.setScalar(1 + eased * 4.2);
            pulseMat.opacity = (1 - eased) * 0.9;
          }
        } else {
          pulseMat.opacity = 0;
        }
      });

      // Smoothly damped camera preset / node-focus flight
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

      controls.autoRotateSpeed = orbitSpeedRef.current;
      controls.autoRotate =
        !prefersReduced && autoOrbitRef.current && isPlayingRef.current;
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
      controls.removeEventListener('end', onOrbitEnd);
      controls.removeEventListener('change', onOrbitChange);
      controls.dispose();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      resizeObserver.disconnect();
      disposeSceneObject(scene);
      disposeEnv();
      renderer.dispose();
      cameraRef.current = null;
      controlsRef.current = null;
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const sceneTabs: { id: SportSceneId; label: string }[] = [
    { id: 'core', label: t.studio3d.scenes.core.tab },
    { id: 'rowing', label: t.studio3d.scenes.rowing.tab },
    { id: 'basketball', label: t.studio3d.scenes.basketball.tab },
    { id: 'sailing', label: t.studio3d.scenes.sailing.tab },
  ];

  const activeCopy = t.studio3d.scenes[activeScene];
  const nodeTestState: SensorTestState = testStates[activeNode.slug] ?? 'idle';

  // Deterministic live telemetry values with subtle realistic jitter
  const liveMetrics = useMemo(() => {
    return activeNode.metrics.map((metric, idx) => {
      const wave = Math.sin(sampleTick * 0.85 + idx * 1.45 + activeNode.nodeId.charCodeAt(7));
      const raw =
        metric.variance > 0
          ? metric.base + wave * metric.variance
          : metric.base;
      const decimals = metric.decimals ?? 0;
      const formatted =
        metric.id === 'latency' && lastPingMs[activeNode.slug]
          ? String(lastPingMs[activeNode.slug])
          : raw.toFixed(decimals);
      return {
        ...metric,
        value: formatted,
      };
    });
  }, [activeNode, lastPingMs, sampleTick]);

  // Smooth SVG sparkline points representing live sensor signal stream
  const sparklinePoints = useMemo(() => {
    const pts: string[] = [];
    const total = 22;
    const seed = activeNode.nodeId.charCodeAt(7);
    for (let i = 0; i < total; i++) {
      const x = (i / (total - 1)) * 220;
      const phase = (sampleTick + i) * 0.65 + seed;
      const amp = nodeTestState === 'testing' ? 14 : 9;
      const y =
        20 -
        Math.sin(phase) * amp -
        Math.cos(phase * 0.45) * 4;
      pts.push(`${x.toFixed(1)},${Math.max(3, Math.min(37, y)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activeNode.nodeId, nodeTestState, sampleTick]);

  const hoveredNode = hoveredNodeSlug
    ? ECOSYSTEM_SENSOR_NODES.find((n) => n.slug === hoveredNodeSlug)
    : null;

  return (
    <section
      id="studio-3d"
      aria-label={t.studio3d.eyebrow}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3">
              {t.studio3d.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {t.studio3d.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {isFr
                ? 'Faites pivoter la scène 3D, cliquez sur un nœud capteur lumineux et testez la télémétrie en direct pour chacune des 5 applications MOTION AI.'
                : 'Rotate the 3D scene, click any glowing sensor beacon, and run live telemetry diagnostics across all 5 MOTION AI applications.'}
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
                    if (tab.id !== 'core') {
                      const matchingNode = ECOSYSTEM_SENSOR_NODES.find(
                        (n) => n.sportScene === tab.id
                      );
                      if (matchingNode) setSelectedNodeSlug(matchingNode.slug);
                    }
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

        {/* 5-App Live Sensor Node Quick-Select Strip */}
        <div
          role="tablist"
          aria-label={isFr ? 'Nœuds capteurs des 5 applications' : '5-app sensor nodes'}
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-4"
        >
          {ECOSYSTEM_SENSOR_NODES.map((node) => {
            const active = selectedNodeSlug === node.slug;
            const state = testStates[node.slug] ?? 'idle';
            return (
              <button
                key={node.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  handleSelectSensorNode(node, { switchScene: true, focus: true, pulse: true })
                }
                className={`shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0D0E1B] text-white'
                    : 'bg-[#0A0B16] border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
                style={active ? { borderColor: `${node.accentHex}88` } : undefined}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: state === 'verified' ? '#10B981' : node.accentHex,
                  }}
                />
                <span className="font-mono text-[11px] text-slate-400">
                  {node.nodeId}
                </span>
                <span className="text-xs font-semibold">{node.appName}</span>
                {state === 'verified' && (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                    aria-label="Verified"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive 3D Viewport Stage */}
        <div className="relative h-[560px] sm:h-[620px] rounded-2xl border border-white/12 bg-[#070710] overflow-hidden shadow-[0_24px_80px_-24px_rgba(36,217,255,0.18)]">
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

          {/* Top-Left Scene Info Chip + Live Oscillation Telemetry Overlay */}
          <div className="pointer-events-none hidden md:flex flex-col gap-2.5 absolute top-4 left-4 w-[284px] lg:w-[306px] z-10">
            <div className="pointer-events-auto rounded-xl border border-white/15 bg-[#0B0C18]/94 p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#24D9FF]">
                {activeCopy.kicker}
              </p>
              <h3 className="font-display text-lg font-bold uppercase tracking-tight text-white mt-0.5">
                {activeCopy.title}
              </h3>
              <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                {hoveredNode
                  ? `${isFr ? 'Capteur détecté' : 'Sensor hovered'}: ${hoveredNode.appName} (${hoveredNode.nodeId})`
                  : isFr
                    ? 'Cliquez sur une balise lumineuse 3D pour inspecter le capteur.'
                    : 'Click any glowing 3D beacon to inspect its sensor node.'}
              </p>
            </div>

            <OscillationTelemetryChart
              nodes={ECOSYSTEM_SENSOR_NODES}
              activeNode={activeNode}
              samples={oscSamples}
              isPlaying={isPlaying}
              isFr={isFr}
              orbitSpeedMultiplier={orbitSpeedIdx === 0 ? 0.5 : orbitSpeedIdx === 1 ? 1.0 : 2.0}
              activeTestSlugs={Object.fromEntries(
                Object.entries(testStates).map(([k, v]) => [k, v === 'testing'])
              )}
              onSelectNode={(node) =>
                handleSelectSensorNode(node, { switchScene: true, focus: true, pulse: true })
              }
            />
          </div>

          {/* Mobile Compact Trigger & Sheet for Oscillation Telemetry */}
          <div className="md:hidden absolute top-3 left-3 z-20">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('soft');
                setMobileChartOpen((prev) => !prev);
              }}
              aria-expanded={mobileChartOpen}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-[#0B0C18]/96 text-[11px] font-mono text-white shadow-lg cursor-pointer"
            >
              <Waves className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
              <span>{isFr ? 'Hz Direct' : 'Live Hz'}</span>
            </button>
          </div>
          {mobileChartOpen && (
            <div className="md:hidden absolute inset-x-3 top-12 z-30">
              <OscillationTelemetryChart
                nodes={ECOSYSTEM_SENSOR_NODES}
                activeNode={activeNode}
                samples={oscSamples}
                isPlaying={isPlaying}
                isFr={isFr}
                orbitSpeedMultiplier={orbitSpeedIdx === 0 ? 0.5 : orbitSpeedIdx === 1 ? 1.0 : 2.0}
                activeTestSlugs={Object.fromEntries(
                  Object.entries(testStates).map(([k, v]) => [k, v === 'testing'])
                )}
                onSelectNode={(node) =>
                  handleSelectSensorNode(node, { switchScene: true, focus: true, pulse: true })
                }
              />
            </div>
          )}

          {/* Right-Side Live Sensor Node Inspector Panel (Solid dark surface, zero backdrop-blur) */}
          <div className="pointer-events-none absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-[calc(100%-24px)] sm:w-[292px]">
            <div className="pointer-events-auto rounded-xl border border-white/15 bg-[#0B0C18]/96 shadow-2xl overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Radio
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: activeNode.accentHex }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] font-semibold text-white truncate">
                    {activeNode.nodeId} · {activeNode.appName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setInspectorOpen((prev) => !prev);
                  }}
                  aria-label={inspectorOpen ? 'Collapse inspector' : 'Expand inspector'}
                  className="text-slate-400 hover:text-white cursor-pointer p-0.5"
                >
                  {inspectorOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {inspectorOpen && (
                <div className="p-3.5 space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">
                        {isFr ? activeNode.sensorTitleFr : activeNode.sensorTitleEn}
                      </p>
                      <span
                        className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                          nodeTestState === 'verified'
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : nodeTestState === 'testing'
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                              : 'border-white/15 bg-white/5 text-slate-300'
                        }`}
                      >
                        {nodeTestState === 'verified'
                          ? isFr
                            ? 'Vérifié'
                            : 'Verified'
                          : nodeTestState === 'testing'
                            ? isFr
                              ? 'Test…'
                              : 'Testing…'
                            : isFr
                              ? 'Actif'
                              : 'Live'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {isFr ? activeNode.placementFr : activeNode.placementEn}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1 flex items-center gap-1.5">
                      <Wifi className="w-3 h-3 text-[#24D9FF]" aria-hidden="true" />
                      <span>
                        {activeNode.protocol} · {activeNode.sampleRateHz} Hz
                      </span>
                    </p>
                  </div>

                  {/* Live 4-Metric Readout Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {liveMetrics.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-white/10 bg-[#070710] px-2.5 py-2"
                      >
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 truncate">
                          {isFr ? m.labelFr : m.labelEn}
                        </p>
                        <p
                          className="font-mono text-sm font-semibold tabular-nums mt-0.5 text-white"
                          style={
                            m.id === 'latency'
                              ? { color: activeNode.accentHex }
                              : undefined
                          }
                        >
                          {m.value}
                          {m.unit && (
                            <span className="text-[10px] text-slate-400 ml-0.5">
                              {m.unit}
                            </span>
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Live Signal Sparkline */}
                  <div className="rounded-lg border border-white/10 bg-[#070710] p-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <Activity
                          className="w-3 h-3"
                          style={{ color: activeNode.accentHex }}
                          aria-hidden="true"
                        />
                        {isFr ? 'Signal simulé' : 'Simulated stream'}
                      </span>
                      <span>
                        {nodeTestState === 'verified' && lastPingMs[activeNode.slug]
                          ? `${lastPingMs[activeNode.slug]} ms OK`
                          : `${activeNode.sampleRateHz} Hz`}
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 220 40"
                      className="w-full h-9 overflow-visible"
                      aria-hidden="true"
                    >
                      <line
                        x1="0"
                        y1="20"
                        x2="220"
                        y2="20"
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="3 3"
                      />
                      <polyline
                        fill="none"
                        stroke={activeNode.accentHex}
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={sparklinePoints}
                      />
                    </svg>
                  </div>

                  {/* Primary Sensor Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={nodeTestState === 'testing'}
                      onClick={() => handleTestSensor(activeNode)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-[#24D9FF] text-[#070710] hover:bg-[#4ee0ff] disabled:opacity-70 transition-colors cursor-pointer"
                    >
                      <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {nodeTestState === 'testing'
                          ? isFr
                            ? 'Ping…'
                            : 'Pinging…'
                          : isFr
                            ? 'Tester'
                            : 'Test Node'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleSelectSensorNode(activeNode, {
                          focus: true,
                          pulse: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-medium uppercase tracking-wider border border-white/15 bg-[#121426] text-slate-200 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                      <span>{isFr ? 'Centrer' : 'Focus'}</span>
                    </button>
                  </div>

                  {activeApp && (
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          onSelectApp(activeApp.slug);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-white hover:text-[#24D9FF] transition-colors cursor-pointer"
                      >
                        <span>{isFr ? 'Fiche app' : 'Open detail'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#24D9FF]" />
                      </button>
                      <a
                        href={activeApp.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => triggerHaptic('tap')}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                      >
                        <span>{isFr ? 'Ouvrir live' : 'Live app'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Collapsible Bottom Control Dock */}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-col items-center">
            <div className="pointer-events-auto max-w-full rounded-xl border border-white/15 bg-[#0B0C18]/96 shadow-xl overflow-hidden">
              <div className="px-3 py-2 flex items-center justify-between gap-4 border-b border-white/10">
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#24D9FF]" aria-hidden="true" />
                  <span>{t.studio3d.controlsLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setControlsOpen((prev) => !prev);
                  }}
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
                <div className="p-2.5 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  {/* Step Rotation Controls */}
                  <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                    <button
                      type="button"
                      onClick={() => triggerRotateStep(-Math.PI / 4)}
                      aria-label={isFr ? 'Pivoter à gauche' : 'Rotate left 45 degrees'}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#121426] text-slate-200 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerRotateStep(Math.PI / 4)}
                      aria-label={isFr ? 'Pivoter à droite' : 'Rotate right 45 degrees'}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#121426] text-slate-200 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('soft');
                        setOrbitSpeedIdx((prev) => (prev + 1) % ORBIT_SPEEDS.length);
                      }}
                      title={isFr ? 'Vitesse de rotation' : 'Rotation speed'}
                      className="px-2 h-7 rounded-md bg-[#121426] text-[11px] font-mono text-[#24D9FF] hover:bg-white/10 cursor-pointer"
                    >
                      {ORBIT_SPEEDS[orbitSpeedIdx].label}
                    </button>
                  </div>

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

                  {/* Finish Mode */}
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

                    {/* Accessible Haptic Vibration Feedback Toggle Switch */}
                    <div className="inline-flex items-center gap-2 pl-2 pr-1.5 h-7 rounded-md border border-white/12 bg-[#121426]">
                      {hapticsOn ? (
                        <Vibrate
                          className="w-3.5 h-3.5 text-[#24D9FF] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <VibrateOff
                          className="w-3.5 h-3.5 text-slate-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <label
                        htmlFor="studio-haptics-switch"
                        className="text-[11px] font-medium text-slate-200 cursor-pointer select-none whitespace-nowrap"
                      >
                        {isFr ? 'Haptique' : 'Haptics'}
                      </label>
                      <button
                        id="studio-haptics-switch"
                        type="button"
                        role="switch"
                        aria-checked={hapticsOn}
                        aria-label={
                          isFr
                            ? 'Activer ou désactiver le retour haptique par vibration'
                            : 'Toggle haptic vibration feedback'
                        }
                        title={
                          supportsVibrate
                            ? isFr
                              ? hapticsOn
                                ? 'Vibrations actives — cliquer pour couper'
                                : 'Vibrations coupées — cliquer pour activer'
                              : hapticsOn
                                ? 'Haptic vibration enabled — click to disable'
                                : 'Haptic vibration disabled — click to enable'
                            : isFr
                              ? 'Préférence haptique sauvegardée (vibration non prise en charge sur cet appareil)'
                              : 'Haptics preference saved (vibration API unavailable on this device)'
                        }
                        onClick={() => {
                          const next = !hapticsOn;
                          setHapticsOn(next);
                          setHapticsEnabled(next);
                          if (next) triggerHaptic('select');
                        }}
                        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C18] ${
                          hapticsOn
                            ? 'border-[#24D9FF]/80 bg-[#24D9FF]/25'
                            : 'border-white/20 bg-[#070710]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-3 w-3 rounded-full transition-transform duration-150 ${
                            hapticsOn
                              ? 'translate-x-4 bg-[#24D9FF]'
                              : 'translate-x-0.5 bg-slate-400'
                          }`}
                        />
                      </button>
                      <span
                        aria-live="polite"
                        className={`font-mono text-[9px] uppercase tracking-wider w-6 text-right ${
                          hapticsOn ? 'text-[#24D9FF]' : 'text-slate-400'
                        }`}
                      >
                        {hapticsOn ? 'ON' : 'OFF'}
                      </span>
                    </div>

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
