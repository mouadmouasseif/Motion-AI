import type { SportSceneId } from '../components/three/motionModels';

export interface SensorMetricDef {
  id: string;
  labelEn: string;
  labelFr: string;
  unit: string;
  base: number;
  variance: number;
  decimals?: number;
}

export interface EcosystemSensorNode {
  slug: string;
  nodeId: string;
  appName: string;
  sportScene: Exclude<SportSceneId, 'core'>;
  accentHex: string;
  colorInt: number;
  sensorTitleEn: string;
  sensorTitleFr: string;
  placementEn: string;
  placementFr: string;
  protocol: string;
  sampleRateHz: number;
  /** World-space position in the Ecosystem Core scene */
  corePosition: [number, number, number];
  /** World-space position inside its dedicated sport scene */
  sportPosition: [number, number, number];
  /** Camera viewpoint when inspecting this node in the Core scene */
  coreCameraPos: [number, number, number];
  /** Camera viewpoint when inspecting this node in its sport scene */
  sportCameraPos: [number, number, number];
  metrics: SensorMetricDef[];
}

export const ECOSYSTEM_SENSOR_NODES: EcosystemSensorNode[] = [
  {
    slug: 'rowmotion-ai',
    nodeId: 'NODE-RW01',
    appName: 'RowMotion AI',
    sportScene: 'rowing',
    accentHex: '#24D9FF',
    colorInt: 0x24d9ff,
    sensorTitleEn: 'Oarlock IMU & Catch Pose',
    sensorTitleFr: 'IMU Dames de nage & Posture',
    placementEn: 'Port/Starboard oar gate & lumbar axis',
    placementFr: 'Dame de nage bâbord/tribord & axe lombaire',
    protocol: 'BLE 5.3 · 6-Axis IMU',
    sampleRateHz: 100,
    corePosition: [-2.15, 0.95, 1.35],
    sportPosition: [-0.9, 1.28, 0.52],
    coreCameraPos: [-4.6, 2.55, 3.8],
    sportCameraPos: [-3.4, 2.35, 3.6],
    metrics: [
      { id: 'spm', labelEn: 'Stroke Rate', labelFr: 'Cadence', unit: 'spm', base: 32.0, variance: 0.9, decimals: 1 },
      { id: 'peak', labelEn: 'Drive Peak', labelFr: 'Pic puissance', unit: 'N', base: 468, variance: 14, decimals: 0 },
      { id: 'speed', labelEn: 'Hull Speed', labelFr: 'Vitesse coque', unit: 'm/s', base: 4.18, variance: 0.08, decimals: 2 },
      { id: 'latency', labelEn: 'Link Latency', labelFr: 'Latence', unit: 'ms', base: 14, variance: 3, decimals: 0 },
    ],
  },
  {
    slug: 'rowmotion-race',
    nodeId: 'NODE-RR02',
    appName: 'RowMotion RACE',
    sportScene: 'rowing',
    accentHex: '#8D3CFF',
    colorInt: 0x8d3cff,
    sensorTitleEn: 'Optical Finish Timing Gate',
    sensorTitleFr: 'Cellule optique d’arrivée',
    placementEn: '2000m finish tower & 6-lane sync beacon',
    placementFr: 'Tour d’arrivée 2000m & balise 6 couloirs',
    protocol: 'Wi-Fi / Offline Mesh',
    sampleRateHz: 500,
    corePosition: [0.0, 0.95, 2.45],
    sportPosition: [1.55, 1.18, -0.45],
    coreCameraPos: [0.4, 2.45, 5.9],
    sportCameraPos: [4.2, 2.25, 2.9],
    metrics: [
      { id: 'prec', labelEn: 'Gate Precision', labelFr: 'Précision', unit: 'ms', base: 2.0, variance: 0.4, decimals: 1 },
      { id: 'lanes', labelEn: 'Active Lanes', labelFr: 'Couloirs actifs', unit: '/6', base: 6, variance: 0, decimals: 0 },
      { id: 'sync', labelEn: 'Sync Health', labelFr: 'Synchro DB', unit: '%', base: 99.6, variance: 0.3, decimals: 1 },
      { id: 'latency', labelEn: 'Link Latency', labelFr: 'Latence', unit: 'ms', base: 19, variance: 4, decimals: 0 },
    ],
  },
  {
    slug: 'basketmotion-ai',
    nodeId: 'NODE-BM03',
    appName: 'BasketMotion AI',
    sportScene: 'basketball',
    accentHex: '#FF6B1A',
    colorInt: 0xff6b1a,
    sensorTitleEn: 'Shot Release & Pose Tracker',
    sensorTitleFr: 'Capteur tir & posture IA',
    placementEn: 'Wrist vector & offline court-side mobile',
    placementFr: 'Vecteur poignet & mobile hors ligne',
    protocol: 'On-Device CV · Offline Ready',
    sampleRateHz: 60,
    corePosition: [-2.18, 1.22, -1.25],
    sportPosition: [0.0, 2.15, 0.65],
    coreCameraPos: [-4.8, 2.9, -2.9],
    sportCameraPos: [3.2, 2.8, 4.4],
    metrics: [
      { id: 'angle', labelEn: 'Release Arc', labelFr: 'Angle de tir', unit: '°', base: 47.2, variance: 0.8, decimals: 1 },
      { id: 'vel', labelEn: 'Ball Speed', labelFr: 'Vitesse ballon', unit: 'm/s', base: 7.4, variance: 0.25, decimals: 2 },
      { id: 'jump', labelEn: 'Vertical Lift', labelFr: 'Détente', unit: 'cm', base: 64, variance: 2.5, decimals: 0 },
      { id: 'latency', labelEn: 'Inference', labelFr: 'Inférence', unit: 'ms', base: 16, variance: 2, decimals: 0 },
    ],
  },
  {
    slug: 'sailmotion-ai',
    nodeId: 'NODE-SM04',
    appName: 'SailMotion AI',
    sportScene: 'sailing',
    accentHex: '#38BDF8',
    colorInt: 0x38bdf8,
    sensorTitleEn: 'ILCA Boom & Hiking Sensor',
    sensorTitleFr: 'Capteur bôme & rappel ILCA',
    placementEn: 'Mast step, boom vang & deck inclinometer',
    placementFr: 'Pied de mât, hale-bas & inclinomètre',
    protocol: 'BLE Marine · IP68',
    sampleRateHz: 50,
    corePosition: [2.15, 1.15, 1.15],
    sportPosition: [-0.25, 1.92, 0.35],
    coreCameraPos: [4.8, 2.8, 3.6],
    sportCameraPos: [-3.5, 2.6, 4.1],
    metrics: [
      { id: 'sog', labelEn: 'Boat Speed', labelFr: 'Vitesse', unit: 'kn', base: 12.6, variance: 0.45, decimals: 1 },
      { id: 'heel', labelEn: 'Heel Angle', labelFr: 'Gîte', unit: '°', base: 11.4, variance: 1.2, decimals: 1 },
      { id: 'boom', labelEn: 'Boom Trim', labelFr: 'Réglage bôme', unit: '°', base: 19.5, variance: 0.9, decimals: 1 },
      { id: 'latency', labelEn: 'Link Latency', labelFr: 'Latence', unit: 'ms', base: 22, variance: 4, decimals: 0 },
    ],
  },
  {
    slug: 'sailmotion-race',
    nodeId: 'NODE-SR05',
    appName: 'SailMotion RACE',
    sportScene: 'sailing',
    accentHex: '#A96BFF',
    colorInt: 0xa96bff,
    sensorTitleEn: 'Windward Mark GPS Buoy',
    sensorTitleFr: 'Bouée GPS au vent',
    placementEn: 'Course mark & live fleet telemetry hub',
    placementFr: 'Bouée de parcours & hub télémétrie flotte',
    protocol: 'RTK GPS · LoRa / 4G',
    sampleRateHz: 10,
    corePosition: [2.08, 0.98, -1.35],
    sportPosition: [1.62, 0.92, -1.2],
    coreCameraPos: [4.9, 2.65, -3.1],
    sportCameraPos: [4.1, 2.5, -3.4],
    metrics: [
      { id: 'fleet', labelEn: 'Tracked Boats', labelFr: 'Bateaux suivis', unit: '', base: 24, variance: 0, decimals: 0 },
      { id: 'wind', labelEn: 'Wind Axis', labelFr: 'Axe du vent', unit: '°', base: 312, variance: 2.5, decimals: 0 },
      { id: 'drift', labelEn: 'Mark Drift', labelFr: 'Dérive bouée', unit: 'cm', base: 18, variance: 3.5, decimals: 0 },
      { id: 'latency', labelEn: 'Link Latency', labelFr: 'Latence', unit: 'ms', base: 28, variance: 5, decimals: 0 },
    ],
  },
];

export function getSensorNodeBySlug(slug: string): EcosystemSensorNode | undefined {
  return ECOSYSTEM_SENSOR_NODES.find((node) => node.slug === slug);
}
