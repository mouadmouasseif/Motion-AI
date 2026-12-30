import * as THREE from 'three';
import {
  createBasketballTexture,
  createContactShadowTexture,
  createWaterGridTexture,
} from './webglUtils';

export type SportSceneId = 'core' | 'rowing' | 'basketball' | 'sailing';
export type FinishMode = 'studio' | 'wireframe' | 'skeleton';

export interface SceneAssembly {
  id: SportSceneId;
  group: THREE.Group;
  update: (elapsed: number, dt: number) => void;
  setFinishMode: (mode: FinishMode) => void;
}

function createSkeletonJointsAndVectors(
  points: THREE.Vector3[],
  edges: [number, number][],
  nodeColor = 0x24d9ff,
  lineColor = 0x8d3cff
): THREE.Group {
  const skel = new THREE.Group();

  const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({ color: nodeColor });
  points.forEach((pt, idx) => {
    const sphere = new THREE.Mesh(nodeGeo, nodeMat);
    sphere.position.copy(pt);
    if (idx % 2 === 1) {
      sphere.scale.setScalar(0.85);
    }
    skel.add(sphere);
  });

  const linePositions: number[] = [];
  edges.forEach(([a, b]) => {
    const pa = points[a];
    const pb = points[b];
    if (!pa || !pb) return;
    linePositions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
  });

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
  const lineMat = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: 0.92,
  });
  skel.add(new THREE.LineSegments(lineGeo, lineMat));

  return skel;
}

function attachFinishController(
  group: THREE.Group,
  skeletonGroup: THREE.Group
): (mode: FinishMode) => void {
  const originalWireframes = new Map<THREE.Material, boolean>();
  const originalOpacity = new Map<THREE.Material, { transparent: boolean; opacity: number }>();

  group.traverse((obj) => {
    // Keep skeletonGroup separate from wireframe/opacity dimming
    let ancestor: THREE.Object3D | null = obj;
    while (ancestor) {
      if (ancestor === skeletonGroup) return;
      ancestor = ancestor.parent;
    }

    const mesh = obj as THREE.Mesh;
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if ('wireframe' in m && !originalWireframes.has(m)) {
          originalWireframes.set(
            m,
            Boolean((m as THREE.MeshStandardMaterial).wireframe)
          );
        }
        if (!originalOpacity.has(m)) {
          originalOpacity.set(m, {
            transparent: m.transparent,
            opacity: m.opacity,
          });
        }
      });
    }
  });

  return (mode: FinishMode) => {
    const isWire = mode === 'wireframe';
    const isSkeleton = mode === 'skeleton';

    originalWireframes.forEach((baseVal, mat) => {
      if ('wireframe' in mat) {
        (mat as THREE.MeshStandardMaterial).wireframe = isWire ? true : baseVal;
      }
    });

    originalOpacity.forEach((base, mat) => {
      if (isSkeleton) {
        mat.transparent = true;
        mat.opacity = Math.min(base.opacity, 0.34);
      } else {
        mat.transparent = base.transparent;
        mat.opacity = base.opacity;
      }
    });

    skeletonGroup.visible = isSkeleton;
  };
}

function createBasePlinth(accentColor: number): THREE.Group {
  const plinth = new THREE.Group();

  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    shadowMat
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.02;
  plinth.add(shadowPlane);

  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.55, 2.6, 72),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.005;
  plinth.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.53, 64),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.006;
  plinth.add(innerRing);

  return plinth;
}

/**
 * 1. MOTION AI CORE — Sculptural 3D recreation of the official MOTION AI logo
 * (angular royal-purple & brushed-silver M blades, kinetic speed streaks, and
 * biomechanical runner node silhouette) surrounded by 5 orbiting domain
 * sculptures: Basketball, ILCA Sailing, Rowing/Aviron, Data, and Analysis.
 */
export function buildMotionCoreScene(): SceneAssembly {
  const group = new THREE.Group();
  group.name = 'motion-core';
  group.add(createBasePlinth(0x8d3cff));

  // Shared PBR Materials (varied roughness/metalness across adjacent layers)
  const purpleBladeMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.48,
    roughness: 0.24,
    metalness: 0.68,
  });
  const silverBladeMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf5,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.14,
    roughness: 0.18,
    metalness: 0.88,
  });
  const darkCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x181c30,
    roughness: 0.36,
    metalness: 0.78,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x24d9ff,
    emissive: 0x24d9ff,
    emissiveIntensity: 0.75,
    roughness: 0.18,
    metalness: 0.35,
  });
  const purpleGlowMat = new THREE.MeshStandardMaterial({
    color: 0x8d3cff,
    emissive: 0x8d3cff,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.45,
  });

  const makeBlade = (
    points: [number, number][],
    depth: number,
    mat: THREE.Material,
    zOffset = 0
  ): THREE.Mesh => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -depth / 2 + zOffset);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // --- Central Sculptural MOTION AI Official Logo Assembly ---
  const logoCore = new THREE.Group();
  logoCore.position.set(0, 1.48, 0);

  // Left tall purple angular blade (signature sharp M left arch)
  const leftPurpleBlade = makeBlade(
    [
      [-0.86, -0.78],
      [-0.98, 0.88],
      [-0.9, 0.94],
      [-0.08, 0.05],
      [-0.18, -0.06],
      [-0.82, 0.66],
      [-0.78, -0.78],
    ],
    0.16,
    purpleBladeMat,
    0.02
  );
  logoCore.add(leftPurpleBlade);

  // Inner tapered silver slash rising inside left arch
  const innerSilverSlash = makeBlade(
    [
      [-0.56, -0.64],
      [-0.72, 0.44],
      [-0.64, 0.46],
      [-0.46, -0.6],
    ],
    0.11,
    silverBladeMat,
    -0.06
  );
  logoCore.add(innerSilverSlash);

  // Upper diagonal silver wing sweeping down-right from center peak
  const upperSilverWing = makeBlade(
    [
      [-0.56, 1.06],
      [-0.44, 1.12],
      [0.32, 0.22],
      [0.18, 0.14],
    ],
    0.14,
    silverBladeMat,
    -0.04
  );
  logoCore.add(upperSilverWing);

  // Upper-right purple chevron crest (matching the logo's bold angled apex)
  const rightPurpleCrest = makeBlade(
    [
      [0.1, 0.72],
      [0.64, 1.08],
      [0.72, 1.02],
      [0.44, 0.28],
      [0.28, 0.34],
      [0.48, 0.82],
      [0.16, 0.62],
    ],
    0.15,
    purpleBladeMat,
    0.04
  );
  logoCore.add(rightPurpleCrest);

  // Far-right tall razor silver blade
  const rightSilverBlade = makeBlade(
    [
      [0.58, -0.62],
      [0.84, 0.92],
      [0.98, 0.98],
      [0.74, -0.64],
    ],
    0.14,
    silverBladeMat,
    0.0
  );
  logoCore.add(rightSilverBlade);

  // Back holographic energy edge halo behind logo
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.016, 10, 72),
    new THREE.MeshBasicMaterial({
      color: 0x8d3cff,
      transparent: true,
      opacity: 0.26,
    })
  );
  haloRing.position.set(0, 0.12, -0.18);
  logoCore.add(haloRing);

  // Kinetic speed streaks streaming horizontally from the left (echoing the logo)
  const streakGroup = new THREE.Group();
  const streakSpecs = [
    { x: -1.35, y: 0.36, w: 0.72, mat: purpleGlowMat },
    { x: -1.28, y: 0.16, w: 0.54, mat: silverBladeMat },
    { x: -1.44, y: -0.02, w: 0.86, mat: cyanGlowMat },
    { x: -1.22, y: -0.22, w: 0.62, mat: purpleGlowMat },
    { x: -1.38, y: -0.44, w: 0.76, mat: silverBladeMat },
  ];
  const streakGeo = new THREE.BoxGeometry(1, 0.026, 0.03);
  streakSpecs.forEach((s, idx) => {
    const bar = new THREE.Mesh(streakGeo, s.mat);
    bar.scale.x = s.w;
    bar.position.set(s.x, s.y, (idx % 2 === 0 ? 1 : -1) * 0.06);
    bar.userData.baseX = s.x;
    streakGroup.add(bar);
  });
  logoCore.add(streakGroup);

  // Subtle stylized faceted biomechanical runner bursting forward on the right side
  const runnerGroup = new THREE.Group();
  runnerGroup.position.set(0.28, -0.14, 0.24);
  const runnerPts = [
    new THREE.Vector3(0.26, 0.58, 0.02), // 0: head
    new THREE.Vector3(0.18, 0.38, 0.0), // 1: neck/chest
    new THREE.Vector3(0.02, 0.36, -0.05), // 2: rear shoulder
    new THREE.Vector3(0.32, 0.34, 0.06), // 3: front shoulder
    new THREE.Vector3(-0.08, 0.1, -0.02), // 4: hip
    new THREE.Vector3(-0.22, 0.24, -0.08), // 5: rear elbow
    new THREE.Vector3(-0.34, 0.14, -0.1), // 6: rear hand
    new THREE.Vector3(0.46, 0.24, 0.08), // 7: front elbow
    new THREE.Vector3(0.56, 0.44, 0.1), // 8: front hand
    new THREE.Vector3(0.24, -0.1, 0.06), // 9: front knee
    new THREE.Vector3(0.08, -0.44, 0.08), // 10: front foot
    new THREE.Vector3(-0.36, -0.14, -0.04), // 11: rear knee
    new THREE.Vector3(-0.56, -0.48, -0.06), // 12: rear foot
  ];
  const runnerSkeleton = createSkeletonJointsAndVectors(
    runnerPts,
    [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [5, 6],
      [3, 7],
      [7, 8],
      [4, 9],
      [9, 10],
      [4, 11],
      [11, 12],
      [2, 4],
      [3, 4],
    ],
    0x24d9ff,
    0xffffff
  );
  runnerGroup.add(runnerSkeleton);
  // Faceted low-poly chest core prism on the runner figure
  const chestFacet = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0x8d3cff,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.72,
      flatShading: true,
    })
  );
  chestFacet.scale.set(1.0, 1.45, 0.75);
  chestFacet.position.set(0.08, 0.26, 0.0);
  chestFacet.rotation.z = -0.35;
  runnerGroup.add(chestFacet);
  logoCore.add(runnerGroup);

  group.add(logoCore);

  // --- Orbital Ring Track ---
  const orbitRadius = 2.68;
  const orbitSystem = new THREE.Group();
  orbitSystem.position.set(0, 1.38, 0);
  orbitSystem.rotation.x = 0.2;
  orbitSystem.rotation.z = -0.08;

  const trackTorus = new THREE.Mesh(
    new THREE.TorusGeometry(orbitRadius, 0.015, 12, 120),
    new THREE.MeshBasicMaterial({
      color: 0x24d9ff,
      transparent: true,
      opacity: 0.3,
    })
  );
  trackTorus.rotation.x = Math.PI / 2;
  orbitSystem.add(trackTorus);

  const outerTrack = new THREE.Mesh(
    new THREE.TorusGeometry(orbitRadius + 0.22, 0.008, 8, 120),
    new THREE.MeshBasicMaterial({
      color: 0x8d3cff,
      transparent: true,
      opacity: 0.22,
    })
  );
  outerTrack.rotation.x = Math.PI / 2;
  orbitSystem.add(outerTrack);

  // --- 5 Orbiting Domain Sculptures ---
  const orbitItems: THREE.Group[] = [];
  const orbitAngles = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2);

  // 1) BASKETBALL — Textured orange sphere + dark seam rings + mini shot arc
  const basketOrb = new THREE.Group();
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 24),
    new THREE.MeshStandardMaterial({
      map: createBasketballTexture(),
      roughness: 0.56,
      metalness: 0.08,
    })
  );
  ballMesh.castShadow = true;
  basketOrb.add(ballMesh);
  const basketTrailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, -0.18, 0.05),
    new THREE.Vector3(-0.14, 0.28, 0),
    new THREE.Vector3(0.28, 0.14, -0.05),
  ]);
  basketOrb.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(basketTrailCurve, 24, 0.014, 8, false),
      new THREE.MeshBasicMaterial({
        color: 0xff6b1a,
        transparent: true,
        opacity: 0.85,
      })
    )
  );
  const rimHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.012, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.45 })
  );
  rimHalo.rotation.set(Math.PI / 2.2, 0.3, 0);
  basketOrb.add(rimHalo);
  orbitItems.push(basketOrb);

  // 2) ILCA SAILING — Mini dinghy hull + tall mast + triangular white/cyan sail + wake
  const ilcaOrb = new THREE.Group();
  const ilcaHullShape = new THREE.Shape();
  ilcaHullShape.moveTo(0, 0.36);
  ilcaHullShape.quadraticCurveTo(0.14, 0.12, 0.13, -0.26);
  ilcaHullShape.lineTo(-0.13, -0.26);
  ilcaHullShape.quadraticCurveTo(-0.14, 0.12, 0, 0.36);
  const ilcaHullGeo = new THREE.ExtrudeGeometry(ilcaHullShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  ilcaHullGeo.rotateX(Math.PI / 2);
  const ilcaHull = new THREE.Mesh(ilcaHullGeo, silverBladeMat);
  ilcaHull.position.y = -0.14;
  ilcaOrb.add(ilcaHull);
  const ilcaMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.014, 0.72, 10),
    darkCarbonMat
  );
  ilcaMast.position.set(0, 0.22, 0.08);
  ilcaOrb.add(ilcaMast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(0.36, 0);
  sailShape.quadraticCurveTo(0.24, 0.34, 0.03, 0.58);
  sailShape.lineTo(0, 0.58);
  sailShape.closePath();
  const sailGeo = new THREE.ExtrudeGeometry(sailShape, {
    depth: 0.01,
    bevelEnabled: false,
  });
  sailGeo.rotateY(Math.PI / 2 - 0.18);
  const ilcaSail = new THREE.Mesh(
    sailGeo,
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x24d9ff,
      emissiveIntensity: 0.22,
      roughness: 0.34,
      side: THREE.DoubleSide,
    })
  );
  ilcaSail.position.set(0, -0.06, 0.07);
  ilcaOrb.add(ilcaSail);
  const ilcaWake = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.01, 8, 28, Math.PI * 1.15),
    cyanGlowMat
  );
  ilcaWake.rotation.x = Math.PI / 2;
  ilcaWake.rotation.z = -0.5;
  ilcaWake.position.y = -0.2;
  ilcaOrb.add(ilcaWake);
  ilcaOrb.rotation.z = -0.12;
  orbitItems.push(ilcaOrb);

  // 3) ROWING / AVIRON — Tapered scull shell + rigger + twin animated cyan/purple oars
  const rowOrb = new THREE.Group();
  const scullPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const beam = Math.max(0.004, Math.sin(u * Math.PI) ** 0.85 * 0.065);
    scullPts.push(new THREE.Vector2(beam, (u - 0.5) * 0.92));
  }
  const scullGeo = new THREE.LatheGeometry(scullPts, 14);
  scullGeo.rotateX(Math.PI / 2);
  scullGeo.scale(1, 0.65, 1);
  rowOrb.add(new THREE.Mesh(scullGeo, silverBladeMat));
  const miniRigger = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.38, 8),
    darkCarbonMat
  );
  miniRigger.rotation.z = Math.PI / 2;
  miniRigger.position.set(0, 0.04, 0.02);
  rowOrb.add(miniRigger);

  const makeMiniOar = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.19, 0.04, 0.02);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.006, 0.48, 8),
      darkCarbonMat
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(side * 0.14, 0, 0);
    pivot.add(shaft);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.012, 0.05),
      side === 1 ? cyanGlowMat : purpleGlowMat
    );
    blade.position.set(side * 0.36, 0, 0);
    pivot.add(blade);
    return pivot;
  };
  const miniPortOar = makeMiniOar(-1);
  const miniStarboardOar = makeMiniOar(1);
  rowOrb.add(miniPortOar, miniStarboardOar);
  rowOrb.rotation.y = 0.5;
  orbitItems.push(rowOrb);

  // 4) DATA — Pulsing translucent telemetry bar-chart columns on dark disc base
  const dataOrb = new THREE.Group();
  const dataBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.045, 28),
    darkCarbonMat
  );
  dataBase.position.y = -0.22;
  dataOrb.add(dataBase);
  const barMeshes: THREE.Mesh[] = [];
  const barHeights = [0.18, 0.34, 0.28, 0.48, 0.38];
  barHeights.forEach((h, idx) => {
    const xPos = (idx - 2) * 0.105;
    const mat = idx % 2 === 0 ? cyanGlowMat : purpleGlowMat;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 1, 0.085), mat);
    bar.scale.y = h;
    bar.position.set(xPos, -0.19 + h / 2, 0);
    bar.userData.baseH = h;
    bar.userData.phase = idx * 0.9;
    dataOrb.add(bar);
    barMeshes.push(bar);
  });
  const dataFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.62, 0.56, 0.24)),
    new THREE.LineBasicMaterial({ color: 0x24d9ff, transparent: true, opacity: 0.35 })
  );
  dataFrame.position.y = 0.06;
  dataOrb.add(dataFrame);
  orbitItems.push(dataOrb);

  // 5) ANALYSIS — Glowing dual-axis biomechanical tracking reticle + joint constellation
  const analysisOrb = new THREE.Group();
  const reticleOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.015, 10, 48),
    cyanGlowMat
  );
  const reticleInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.012, 10, 42),
    purpleGlowMat
  );
  reticleInner.rotation.y = Math.PI / 2;
  analysisOrb.add(reticleOuter, reticleInner);
  const miniSkel = createSkeletonJointsAndVectors(
    [
      new THREE.Vector3(0, 0.14, 0),
      new THREE.Vector3(-0.1, 0.02, 0.04),
      new THREE.Vector3(0.1, 0.02, -0.04),
      new THREE.Vector3(0, -0.14, 0),
    ],
    [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [1, 2],
    ],
    0xffffff,
    0x24d9ff
  );
  analysisOrb.add(miniSkel);
  orbitItems.push(analysisOrb);

  // Position all 5 sculptures evenly around the orbital ring
  orbitItems.forEach((item, idx) => {
    const a = orbitAngles[idx];
    item.position.set(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius);
    orbitSystem.add(item);
  });
  group.add(orbitSystem);

  // Skeleton Keypoints Overlay for the full MOTION AI Core & Orbital Web
  const skelPoints = [
    new THREE.Vector3(0, 2.55, 0),
    new THREE.Vector3(-0.92, 2.38, 0.06),
    new THREE.Vector3(0.92, 2.38, 0.06),
    new THREE.Vector3(-0.84, 0.72, 0),
    new THREE.Vector3(0.84, 0.72, 0),
    new THREE.Vector3(0, 1.54, 0.24),
    new THREE.Vector3(0, 1.54, -0.24),
  ];
  const skeletonGroup = createSkeletonJointsAndVectors(
    skelPoints,
    [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [1, 5],
      [2, 5],
      [5, 3],
      [5, 4],
      [0, 6],
      [6, 3],
      [6, 4],
    ],
    0x24d9ff,
    0x8d3cff
  );
  skeletonGroup.visible = false;
  group.add(skeletonGroup);

  const setFinishMode = attachFinishController(group, skeletonGroup);

  return {
    id: 'core',
    group,
    setFinishMode,
    update: (elapsed) => {
      // Gentle levitation & poise of the central MOTION AI logo core
      logoCore.position.y = 1.48 + Math.sin(elapsed * 1.35) * 0.07;
      logoCore.rotation.y = Math.sin(elapsed * 0.55) * 0.18;
      haloRing.rotation.z = elapsed * 0.4;
      skeletonGroup.rotation.y = logoCore.rotation.y;
      skeletonGroup.position.y = Math.sin(elapsed * 1.35) * 0.07;

      // Subtle kinetic pulse on the left speed streaks
      streakGroup.children.forEach((child, idx) => {
        const baseX = child.userData.baseX as number;
        child.position.x = baseX + Math.sin(elapsed * 2.8 + idx * 0.7) * 0.045;
      });

      // Revolve the 5 domain sculptures smoothly around the core
      orbitSystem.rotation.y = elapsed * 0.28;
      orbitItems.forEach((item, idx) => {
        item.position.y = Math.sin(elapsed * 1.8 + idx * 1.25) * 0.11;
      });

      // Individual domain micro-animations
      ballMesh.rotation.y = elapsed * 1.4;
      ballMesh.rotation.x = elapsed * 0.65;
      ilcaOrb.rotation.z = -0.12 + Math.sin(elapsed * 1.9) * 0.07;
      const sweep = Math.sin(elapsed * 2.6) * 0.36;
      miniPortOar.rotation.y = -sweep;
      miniStarboardOar.rotation.y = sweep;
      barMeshes.forEach((bar) => {
        const baseH = bar.userData.baseH as number;
        const phase = bar.userData.phase as number;
        const h = baseH * (0.72 + 0.38 * (0.5 + 0.5 * Math.sin(elapsed * 2.5 + phase)));
        bar.scale.y = h;
        bar.position.y = -0.19 + h / 2;
      });
      reticleOuter.rotation.z = elapsed * 0.9;
      reticleInner.rotation.x = -elapsed * 1.15;
    },
  };
}

/**
 * 2. ROWMOTION AI & RACE — Racing scull shell, carbon rigger, animated sculling oars,
 * cyan blade trajectory spline, purple lane markers, and rower skeleton keypoints.
 */
export function buildRowingScene(): SceneAssembly {
  const group = new THREE.Group();
  group.name = 'rowmotion';
  group.add(createBasePlinth(0x24d9ff));

  const waterPlane = new THREE.Mesh(
    new THREE.CircleGeometry(2.54, 64),
    new THREE.MeshStandardMaterial({
      map: createWaterGridTexture('#24D9FF'),
      color: 0x0b1628,
      roughness: 0.16,
      metalness: 0.72,
      transparent: true,
      opacity: 0.92,
    })
  );
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = 0.04;
  waterPlane.receiveShadow = true;
  group.add(waterPlane);

  const boatRig = new THREE.Group();
  boatRig.position.set(0, 0.22, 0);

  const hullPoints: THREE.Vector2[] = [];
  const halfLen = 2.25;
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const y = (u - 0.5) * 2 * halfLen;
    const beam = Math.sin(u * Math.PI) ** 0.8 * 0.18;
    hullPoints.push(new THREE.Vector2(Math.max(0.004, beam), y));
  }
  const hullGeo = new THREE.LatheGeometry(hullPoints, 18);
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.scale(1, 0.62, 1);

  const carbonHullMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf8,
    roughness: 0.22,
    metalness: 0.35,
  });
  const hullMesh = new THREE.Mesh(hullGeo, carbonHullMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  boatRig.add(hullMesh);

  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x24d9ff,
    emissive: 0x24d9ff,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.7,
  });
  const cockpitRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.018, 10, 32),
    stripeMat
  );
  cockpitRim.rotation.x = Math.PI / 2;
  cockpitRim.scale.set(0.85, 2.6, 1);
  cockpitRim.position.set(0, 0.09, 0);
  boatRig.add(cockpitRim);

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f34,
    roughness: 0.35,
    metalness: 0.82,
  });
  const riggerBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 1.44, 12),
    carbonMat
  );
  riggerBar.rotation.z = Math.PI / 2;
  riggerBar.position.set(0, 0.14, 0.16);
  boatRig.add(riggerBar);

  const seatMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.04, 0.16),
    carbonMat
  );
  seatMesh.position.set(0, 0.12, -0.05);
  boatRig.add(seatMesh);

  const athleteGroup = new THREE.Group();
  athleteGroup.position.set(0, 0.14, -0.05);
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.28, 8, 14),
    new THREE.MeshStandardMaterial({
      color: 0x262c48,
      roughness: 0.55,
      metalness: 0.3,
    })
  );
  torso.position.set(0, 0.26, 0);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x24d9ff,
      emissive: 0x24d9ff,
      emissiveIntensity: 0.28,
      roughness: 0.3,
      metalness: 0.6,
    })
  );
  head.position.set(0, 0.52, 0);
  athleteGroup.add(torso, head);
  boatRig.add(athleteGroup);

  function createOar(side: -1 | 1): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.72, 0.14, 0.16);

    const oarlock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12),
      stripeMat
    );
    pivot.add(oarlock);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.012, 1.75, 12),
      carbonMat
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(side * 0.36, 0, 0);
    pivot.add(shaft);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.06);
    bladeShape.lineTo(0.42, -0.08);
    bladeShape.quadraticCurveTo(0.48, 0, 0.42, 0.08);
    bladeShape.lineTo(0, 0.06);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSize: 0.004,
      bevelThickness: 0.004,
      bevelSegments: 2,
    });
    bladeGeo.center();

    const bladeMat = new THREE.MeshStandardMaterial({
      color: side === 1 ? 0x24d9ff : 0x8d3cff,
      emissive: side === 1 ? 0x24d9ff : 0x8d3cff,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.5,
    });
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.set(side * 1.24, 0, 0);
    blade.rotation.x = Math.PI / 2;
    pivot.add(blade);

    return pivot;
  }

  const portOar = createOar(-1);
  const starboardOar = createOar(1);
  boatRig.add(portOar, starboardOar);

  const arcPoints = [
    new THREE.Vector3(1.9, 0.28, -0.65),
    new THREE.Vector3(2.05, 0.14, 0.0),
    new THREE.Vector3(1.85, 0.22, 0.72),
    new THREE.Vector3(1.92, 0.34, 0.1),
    new THREE.Vector3(1.9, 0.28, -0.65),
  ];
  const arcCurve = new THREE.CatmullRomCurve3(arcPoints, true);
  const arcTube = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 48, 0.015, 8, true),
    new THREE.MeshBasicMaterial({
      color: 0x24d9ff,
      transparent: true,
      opacity: 0.65,
    })
  );
  group.add(arcTube);

  const buoyMat = new THREE.MeshStandardMaterial({
    color: 0x8d3cff,
    emissive: 0x8d3cff,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  [-1.55, 1.55].forEach((x) => {
    const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), buoyMat);
    buoy.position.set(x, 0.09, -1.75);
    group.add(buoy);
  });

  // Biomechanical Rower Posture & Stroke-Angle Skeleton Overlay
  const rowSkelPts = [
    new THREE.Vector3(0, 0.88, -0.05), // 0: head
    new THREE.Vector3(-0.16, 0.66, -0.05), // 1: L shoulder
    new THREE.Vector3(0.16, 0.66, -0.05), // 2: R shoulder
    new THREE.Vector3(0, 0.36, -0.05), // 3: hip/seat
    new THREE.Vector3(-0.72, 0.36, 0.16), // 4: port oarlock
    new THREE.Vector3(0.72, 0.36, 0.16), // 5: starboard oarlock
    new THREE.Vector3(-1.95, 0.24, 0.16), // 6: port blade tip
    new THREE.Vector3(1.95, 0.24, 0.16), // 7: starboard blade tip
    new THREE.Vector3(0, 0.32, 0.38), // 8: foot stretcher
  ];
  const skeletonGroup = createSkeletonJointsAndVectors(
    rowSkelPts,
    [
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 8],
      [1, 4],
      [2, 5],
      [4, 6],
      [5, 7],
      [4, 5],
    ],
    0x24d9ff,
    0x24d9ff
  );
  skeletonGroup.visible = false;
  group.add(skeletonGroup);

  group.add(boatRig);
  const setFinishMode = attachFinishController(group, skeletonGroup);

  return {
    id: 'rowing',
    group,
    setFinishMode,
    update: (elapsed) => {
      const cycle = elapsed * 2.2;
      const sweep = Math.sin(cycle) * 0.42;
      const dip = Math.cos(cycle) * 0.12;

      portOar.rotation.y = -sweep;
      portOar.rotation.z = dip;
      starboardOar.rotation.y = sweep;
      starboardOar.rotation.z = -dip;

      const slide = Math.sin(cycle) * 0.16;
      seatMesh.position.z = -0.05 + slide;
      athleteGroup.position.z = -0.05 + slide;
      torso.rotation.x = Math.sin(cycle) * 0.22;
      boatRig.position.z = Math.cos(cycle) * 0.06;
      boatRig.position.y = 0.22 + Math.sin(cycle * 2) * 0.018;
      skeletonGroup.position.z = boatRig.position.z;
    },
  };
}

/**
 * 3. BASKETMOTION AI — Court floor plinth, tempered glass backboard & breakaway rim,
 * procedural-leather basketball following a glowing parabolic shot trajectory + skeleton vector tree.
 */
export function buildBasketballScene(): SceneAssembly {
  const group = new THREE.Group();
  group.name = 'basketmotion';
  group.add(createBasePlinth(0xff6b1a));

  const courtMat = new THREE.MeshStandardMaterial({
    color: 0x161224,
    roughness: 0.42,
    metalness: 0.25,
  });
  const courtBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.52, 0.06, 64),
    courtMat
  );
  courtBase.position.y = 0.03;
  courtBase.receiveShadow = true;
  group.add(courtBase);

  const laneLineMat = new THREE.MeshBasicMaterial({
    color: 0xff6b1a,
    transparent: true,
    opacity: 0.55,
  });
  const laneBox = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.08, 48, 1, 0, Math.PI),
    laneLineMat
  );
  laneBox.rotation.x = -Math.PI / 2;
  laneBox.rotation.z = -Math.PI / 2;
  laneBox.position.set(0.4, 0.064, 0);
  group.add(laneBox);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x1f243b,
    roughness: 0.3,
    metalness: 0.85,
  });
  const hoopGroup = new THREE.Group();
  hoopGroup.position.set(1.45, 0.06, 0);

  const upright = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.075, 2.35, 16),
    metalMat
  );
  upright.position.set(0.45, 1.18, 0);
  upright.castShadow = true;
  hoopGroup.add(upright);

  const boomArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.09),
    metalMat
  );
  boomArm.position.set(0.22, 2.26, 0);
  hoopGroup.add(boomArm);

  const backboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.88, 1.38),
    new THREE.MeshPhysicalMaterial({
      color: 0xd9f4ff,
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: 0.36,
    })
  );
  backboard.position.set(-0.04, 2.34, 0);
  hoopGroup.add(backboard);

  const frameBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.045, 0.88, 1.38)),
    new THREE.LineBasicMaterial({ color: 0x24d9ff })
  );
  frameBorder.position.copy(backboard.position);
  hoopGroup.add(frameBorder);

  const shooterSquare = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.05, 0.34, 0.44)),
    new THREE.LineBasicMaterial({ color: 0xff6b1a })
  );
  shooterSquare.position.set(-0.045, 2.2, 0);
  hoopGroup.add(shooterSquare);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.02, 12, 36),
    new THREE.MeshStandardMaterial({
      color: 0xff6b1a,
      emissive: 0xff6b1a,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.75,
    })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-0.34, 2.04, 0);
  hoopGroup.add(rim);

  const netMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.14, 0.36, 14, 3, true),
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    })
  );
  netMesh.position.set(-0.34, 1.85, 0);
  hoopGroup.add(netMesh);
  group.add(hoopGroup);

  const shotCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 1.12, 0.25),
    new THREE.Vector3(-0.65, 2.55, 0.12),
    new THREE.Vector3(0.32, 3.02, 0.04),
    new THREE.Vector3(1.11, 2.15, 0.0),
    new THREE.Vector3(1.11, 1.25, 0.0),
  ]);

  const arcTube = new THREE.Mesh(
    new THREE.TubeGeometry(shotCurve, 64, 0.018, 10, false),
    new THREE.MeshStandardMaterial({
      color: 0x24d9ff,
      emissive: 0x24d9ff,
      emissiveIntensity: 0.75,
      roughness: 0.2,
    })
  );
  group.add(arcTube);

  const dotCount = 16;
  const dotGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xff6b1a });
  const arcDots = new THREE.InstancedMesh(dotGeo, dotMat, dotCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dotCount; i++) {
    const pt = shotCurve.getPointAt(i / (dotCount - 1));
    dummy.position.copy(pt);
    dummy.updateMatrix();
    arcDots.setMatrixAt(i, dummy.matrix);
  }
  arcDots.instanceMatrix.needsUpdate = true;
  arcDots.computeBoundingSphere();
  group.add(arcDots);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 28, 28),
    new THREE.MeshStandardMaterial({
      map: createBasketballTexture(),
      roughness: 0.62,
      metalness: 0.06,
    })
  );
  ball.castShadow = true;
  group.add(ball);

  const shooterPos = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.29, 32),
    new THREE.MeshBasicMaterial({
      color: 0x24d9ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    })
  );
  shooterPos.rotation.x = -Math.PI / 2;
  shooterPos.position.set(-1.45, 0.068, 0.25);
  group.add(shooterPos);

  // Shooter Biomechanical Pose + Shot Triangle Skeleton Overlay
  const basketSkelPts = [
    new THREE.Vector3(-1.45, 0.1, 0.25), // 0: foot base
    new THREE.Vector3(-1.48, 0.62, 0.25), // 1: knee bend
    new THREE.Vector3(-1.45, 0.98, 0.25), // 2: hip
    new THREE.Vector3(-1.42, 1.38, 0.25), // 3: shoulder
    new THREE.Vector3(-1.38, 1.56, 0.25), // 4: head
    new THREE.Vector3(-1.45, 1.12, 0.25), // 5: elbow/release start
    new THREE.Vector3(0.32, 3.02, 0.04), // 6: arc apex
    new THREE.Vector3(1.11, 2.1, 0.0), // 7: rim target
  ];
  const skeletonGroup = createSkeletonJointsAndVectors(
    basketSkelPts,
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [5, 6],
      [6, 7],
      [5, 7],
    ],
    0xff6b1a,
    0x24d9ff
  );
  skeletonGroup.visible = false;
  group.add(skeletonGroup);

  const setFinishMode = attachFinishController(group, skeletonGroup);

  return {
    id: 'basketball',
    group,
    setFinishMode,
    update: (elapsed) => {
      const progress = (elapsed * 0.42) % 1;
      const point = shotCurve.getPointAt(progress);
      ball.position.copy(point);
      ball.rotation.z = -elapsed * 5.2;
      ball.rotation.x = elapsed * 1.6;
      const pulse = 1 + Math.sin(elapsed * 3) * 0.06;
      shooterPos.scale.setScalar(pulse);
    },
  };
}

/**
 * 4. SAILMOTION AI & RACE — Chine racing dinghy, sculpted mainsail & jib,
 * animated wind streamlines, regatta buoys, and heel/mast skeleton geometry.
 */
export function buildSailingScene(): SceneAssembly {
  const group = new THREE.Group();
  group.name = 'sailing';
  group.add(createBasePlinth(0x24d9ff));

  const seaPlane = new THREE.Mesh(
    new THREE.CircleGeometry(2.54, 64),
    new THREE.MeshStandardMaterial({
      map: createWaterGridTexture('#8D3CFF'),
      color: 0x091326,
      roughness: 0.18,
      metalness: 0.68,
      transparent: true,
      opacity: 0.92,
    })
  );
  seaPlane.rotation.x = -Math.PI / 2;
  seaPlane.position.y = 0.04;
  seaPlane.receiveShadow = true;
  group.add(seaPlane);

  const yachtRig = new THREE.Group();
  yachtRig.position.set(0, 0.16, 0);

  const hullPlan = new THREE.Shape();
  hullPlan.moveTo(0, 1.55);
  hullPlan.quadraticCurveTo(0.46, 0.65, 0.48, -0.35);
  hullPlan.lineTo(0.4, -1.35);
  hullPlan.lineTo(-0.4, -1.35);
  hullPlan.lineTo(-0.48, -0.35);
  hullPlan.quadraticCurveTo(-0.46, 0.65, 0, 1.55);

  const hullGeo = new THREE.ExtrudeGeometry(hullPlan, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  hullGeo.rotateX(Math.PI / 2);

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.2,
    metalness: 0.28,
  });
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = 0.16;
  hull.castShadow = true;
  yachtRig.add(hull);

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x161b2f,
    roughness: 0.35,
    metalness: 0.78,
  });
  const cockpitDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.06, 1.35),
    darkTrimMat
  );
  cockpitDeck.position.set(0, 0.18, -0.45);
  yachtRig.add(cockpitDeck);

  const rudder = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.38, 0.2),
    new THREE.MeshStandardMaterial({
      color: 0x24d9ff,
      roughness: 0.28,
      metalness: 0.65,
    })
  );
  rudder.position.set(0, 0.02, -1.45);
  yachtRig.add(rudder);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 2.75, 14),
    darkTrimMat
  );
  mast.position.set(0, 1.52, 0.25);
  mast.castShadow = true;
  yachtRig.add(mast);

  const boom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.32, 12),
    darkTrimMat
  );
  boom.rotation.x = Math.PI / 2;
  boom.rotation.y = 0.18;
  boom.position.set(0.11, 0.58, -0.38);
  yachtRig.add(boom);

  const mainShape = new THREE.Shape();
  mainShape.moveTo(0, 0);
  mainShape.lineTo(1.24, 0);
  mainShape.quadraticCurveTo(0.88, 1.25, 0.18, 2.25);
  mainShape.lineTo(0, 2.25);
  mainShape.closePath();

  const mainGeo = new THREE.ExtrudeGeometry(mainShape, {
    depth: 0.015,
    bevelEnabled: false,
  });
  mainGeo.rotateY(Math.PI / 2 - 0.18);

  const mainSailMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const mainsail = new THREE.Mesh(mainGeo, mainSailMat);
  mainsail.position.set(0, 0.59, 0.24);
  mainsail.castShadow = true;
  yachtRig.add(mainsail);

  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(-0.85, 0);
  jibShape.lineTo(-0.02, 1.85);
  jibShape.closePath();
  const jibGeo = new THREE.ExtrudeGeometry(jibShape, {
    depth: 0.012,
    bevelEnabled: false,
  });
  jibGeo.rotateY(Math.PI / 2 - 0.12);
  const jib = new THREE.Mesh(
    jibGeo,
    new THREE.MeshStandardMaterial({
      color: 0x24d9ff,
      emissive: 0x24d9ff,
      emissiveIntensity: 0.2,
      roughness: 0.35,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  jib.position.set(0, 0.44, 0.36);
  yachtRig.add(jib);

  // Skeleton Keypoints Overlay for ILCA Mast / Boom / Hiking Heel Vector
  const sailSkelPts = [
    new THREE.Vector3(0, 0.16, 0.25), // 0: mast step
    new THREE.Vector3(0, 2.88, 0.25), // 1: masthead
    new THREE.Vector3(0.22, 0.58, -1.0), // 2: boom clew
    new THREE.Vector3(0, 0.16, 1.55), // 3: bow
    new THREE.Vector3(0, 0.16, -1.35), // 4: stern
    new THREE.Vector3(-0.68, 0.45, -0.2), // 5: hiking sailor hip/weight offset
  ];
  const skeletonGroup = createSkeletonJointsAndVectors(
    sailSkelPts,
    [
      [0, 1],
      [1, 2],
      [0, 2],
      [1, 3],
      [3, 4],
      [0, 5],
      [1, 5],
    ],
    0x24d9ff,
    0x8d3cff
  );
  skeletonGroup.visible = false;
  yachtRig.add(skeletonGroup);

  group.add(yachtRig);

  const windGroup = new THREE.Group();
  const windOffsets = [0.95, 1.45, 1.95];
  windOffsets.forEach((h, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.4, h, 1.3),
      new THREE.Vector3(-0.35, h + 0.08, 0.4),
      new THREE.Vector3(0.45, h + 0.04, -0.55),
      new THREE.Vector3(1.15, h - 0.06, -1.55),
    ]);
    const windRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.014, 8, false),
      new THREE.MeshBasicMaterial({
        color: idx === 1 ? 0x8d3cff : 0x24d9ff,
        transparent: true,
        opacity: 0.72,
      })
    );
    windGroup.add(windRibbon);
  });
  group.add(windGroup);

  const markMat = new THREE.MeshStandardMaterial({
    color: 0x8d3cff,
    emissive: 0x8d3cff,
    emissiveIntensity: 0.55,
    roughness: 0.28,
  });
  const markCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 16), markMat);
  markCone.position.set(-1.6, 0.21, 1.1);
  const markCone2 = markCone.clone();
  markCone2.position.set(1.65, 0.21, -1.25);
  group.add(markCone, markCone2);

  const setFinishMode = attachFinishController(group, skeletonGroup);

  return {
    id: 'sailing',
    group,
    setFinishMode,
    update: (elapsed) => {
      yachtRig.rotation.z = -0.14 + Math.sin(elapsed * 1.35) * 0.06;
      yachtRig.rotation.x = Math.cos(elapsed * 1.1) * 0.035;
      yachtRig.position.y = 0.16 + Math.sin(elapsed * 1.7) * 0.03;
      windGroup.position.z = ((elapsed * 0.35) % 0.4) - 0.2;
      markCone.rotation.z = Math.sin(elapsed * 1.8) * 0.08;
      markCone2.rotation.z = Math.cos(elapsed * 1.6) * 0.08;
    },
  };
}

export function buildSceneById(id: SportSceneId): SceneAssembly {
  switch (id) {
    case 'rowing':
      return buildRowingScene();
    case 'basketball':
      return buildBasketballScene();
    case 'sailing':
      return buildSailingScene();
    case 'core':
    default:
      return buildMotionCoreScene();
  }
}
