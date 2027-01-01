import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  detectSoftwareWebGL,
  disposeSceneObject,
  scheduleSoftwareFrame,
} from './webglUtils';

/**
 * Ambient 3D biomechanics trajectory field & instanced motion-capture nodes
 * mounted cleanly behind HeroSection content.
 */
export const HeroMotionField3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrowMobile =
      typeof window !== 'undefined' && window.innerWidth < 768;

    if (isNarrowMobile) {
      setWebglUnavailable(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        setWebglUnavailable(true);
        return;
      }

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(renderer);
    if (isSoftwareGl) {
      renderer.setPixelRatio(1);
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    camera.position.set(0, 0.4, 9.2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Dual harmonic biomechanics trajectory ribbons
    const buildSpline = (
      phaseOffset: number,
      amplitudeY: number,
      colorHex: number,
      opacity: number
    ) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const x = (t - 0.5) * 18;
        const y = Math.sin(t * Math.PI * 2.4 + phaseOffset) * amplitudeY;
        const z = Math.cos(t * Math.PI * 1.8 + phaseOffset) * 1.8 - 1.5;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 96, 0.02, 8, false);
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
      });
      return new THREE.Mesh(geo, mat);
    };

    const cyanRibbon = buildSpline(0, 1.35, 0x24d9ff, 0.34);
    const purpleRibbon = buildSpline(Math.PI * 0.75, 1.65, 0x8d3cff, 0.32);
    rootGroup.add(cyanRibbon, purpleRibbon);

    // Subtle orbital wireframe reticle
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.012, 10, 96),
      new THREE.MeshBasicMaterial({
        color: 0x24d9ff,
        transparent: true,
        opacity: 0.16,
      })
    );
    haloRing.rotation.set(Math.PI / 2.6, 0.25, 0);
    haloRing.position.set(2.2, -0.2, -2.5);
    rootGroup.add(haloRing);

    // Instanced floating kinetic telemetry nodes
    const nodeCount = isSoftwareGl ? 64 : 120;
    const nodeGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const baseCoords: Array<{ x: number; y: number; z: number; phase: number; s: number }> = [];
    for (let i = 0; i < nodeCount; i++) {
      const u = (i / nodeCount) * Math.PI * 4;
      const spreadX = ((i % 20) / 20 - 0.5) * 16;
      const spreadY = Math.sin(u * 0.8 + i * 0.35) * 2.8;
      const spreadZ = Math.cos(u * 0.6 + i * 0.2) * 2.6 - 1.8;
      const s = 0.55 + ((i * 7) % 5) * 0.18;

      baseCoords.push({ x: spreadX, y: spreadY, z: spreadZ, phase: i * 0.41, s });
      dummy.position.set(spreadX, spreadY, spreadZ);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      instancedNodes.setMatrixAt(i, dummy.matrix);

      color.setHex(i % 3 === 0 ? 0x24d9ff : i % 3 === 1 ? 0x8d3cff : 0xa96bff);
      instancedNodes.setColorAt(i, color);
    }
    instancedNodes.instanceMatrix.needsUpdate = true;
    if (instancedNodes.instanceColor) instancedNodes.instanceColor.needsUpdate = true;
    instancedNodes.computeBoundingSphere();
    rootGroup.add(instancedNodes);

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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

    const renderFrame = (dt: number, elapsed: number) => {
      if (disposed || contextLost) return;

      pointerCurrent.x = THREE.MathUtils.damp(
        pointerCurrent.x,
        pointerTarget.x,
        4.2,
        dt
      );
      pointerCurrent.y = THREE.MathUtils.damp(
        pointerCurrent.y,
        pointerTarget.y,
        4.2,
        dt
      );

      rootGroup.rotation.y = pointerCurrent.x * 0.14 + Math.sin(elapsed * 0.18) * 0.08;
      rootGroup.rotation.x = -pointerCurrent.y * 0.08;
      haloRing.rotation.z = elapsed * 0.09;

      if (!prefersReduced) {
        for (let i = 0; i < nodeCount; i++) {
          const b = baseCoords[i];
          dummy.position.set(
            b.x,
            b.y + Math.sin(elapsed * 0.8 + b.phase) * 0.18,
            b.z + Math.cos(elapsed * 0.6 + b.phase) * 0.14
          );
          dummy.scale.setScalar(b.s);
          dummy.updateMatrix();
          instancedNodes.setMatrixAt(i, dummy.matrix);
        }
        instancedNodes.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      renderFrame(0.016, 0);
    } else {
      const gl = renderer.getContext();
      const tick = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.1);
        const elapsed = clock.getElapsedTime();
        renderFrame(dt, elapsed);

        if (isSoftwareGl) {
          cancelSoftLoop = scheduleSoftwareFrame(gl, tick);
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        renderFrame(0.016, 0);
        cancelSoftLoop = scheduleSoftwareFrame(gl, tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cancelSoftLoop) cancelSoftLoop();
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      disposeSceneObject(scene);
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-75"
    />
  );
};
