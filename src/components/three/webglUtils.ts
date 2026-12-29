import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return false;
    const rendererStr = String(
      gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? ''
    );
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );
  } catch {
    return false;
  }
}

export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer
): { envTexture: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  pmrem.dispose();

  return {
    envTexture: envRT.texture,
    dispose: () => {
      envRT.dispose();
    },
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(3, 4, 12, 0.85)');
    grad.addColorStop(0.45, 'rgba(7, 7, 16, 0.45)');
    grad.addColorStop(0.78, 'rgba(141, 60, 255, 0.08)');
    grad.addColorStop(1, 'rgba(7, 7, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createBasketballTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
    baseGrad.addColorStop(0, '#FF7A28');
    baseGrad.addColorStop(0.5, '#E85A12');
    baseGrad.addColorStop(1, '#B93E08');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle pebbled grain texture
    ctx.fillStyle = 'rgba(20, 8, 2, 0.14)';
    for (let y = 2; y < height; y += 5) {
      for (let x = (y % 2) * 2; x < width; x += 5) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    // Crisp black basketball seam lines
    ctx.strokeStyle = '#120D0B';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    // Equator seam
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Prime meridian & 180 meridian seams
    ctx.beginPath();
    ctx.moveTo(width * 0.25, 0);
    ctx.lineTo(width * 0.25, height);
    ctx.moveTo(width * 0.75, 0);
    ctx.lineTo(width * 0.75, height);
    ctx.stroke();

    // Characteristic curved side seams
    ctx.beginPath();
    ctx.bezierCurveTo(
      width * 0.08,
      height * 0.18,
      width * 0.12,
      height * 0.82,
      width * 0.04,
      height
    );
    ctx.moveTo(width * 0.04, 0);
    ctx.bezierCurveTo(
      width * 0.12,
      height * 0.18,
      width * 0.08,
      height * 0.82,
      width * 0.04,
      height
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width * 0.54, 0);
    ctx.bezierCurveTo(
      width * 0.44,
      height * 0.28,
      width * 0.44,
      height * 0.72,
      width * 0.54,
      height
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width * 0.96, 0);
    ctx.bezierCurveTo(
      width * 0.86,
      height * 0.28,
      width * 0.86,
      height * 0.72,
      width * 0.96,
      height
    );
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createWaterGridTexture(accentHex = '#24D9FF'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#070A16';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1;

    const step = 32;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.needsUpdate = true;
  return texture;
}

export function disposeSceneObject(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      const matList = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      matList.forEach((mat) => {
        materials.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
        if (std.normalMap) textures.add(std.normalMap);
        if (std.roughnessMap) textures.add(std.roughnessMap);
        if (std.emissiveMap) textures.add(std.emissiveMap);
      });
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

/**
 * Software-WebGL frame pacing: waits for GPU/SwiftShader command fence
 * before scheduling the next animation tick so headless/software tabs remain responsive.
 */
export function scheduleSoftwareFrame(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  callback: () => void
): () => void {
  let cancelled = false;
  let timerId: number | null = null;

  const isWebGL2 =
    typeof WebGL2RenderingContext !== 'undefined' &&
    gl instanceof WebGL2RenderingContext;

  if (isWebGL2 && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (cancelled) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      if (!sync) {
        timerId = window.setTimeout(callback, 80);
        return;
      }
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
        gl.deleteSync(sync);
        timerId = window.setTimeout(callback, 40);
      } else {
        timerId = window.setTimeout(poll, 24);
      }
    };
    timerId = window.setTimeout(poll, 32);
  } else {
    timerId = window.setTimeout(callback, 80);
  }

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
  };
}
