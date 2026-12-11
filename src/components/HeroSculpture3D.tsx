import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

interface KeySpec {
  row: number;
  xU: number;
  wU: number;
  label: string;
  sub?: string;
}

const KEY_LAYOUT: KeySpec[] = [
  // Row 0 (16u total)
  { row: 0, xU: 0, wU: 1, label: 'Esc' },
  { row: 0, xU: 1, wU: 1, label: '1', sub: '!' },
  { row: 0, xU: 2, wU: 1, label: '2', sub: '@' },
  { row: 0, xU: 3, wU: 1, label: '3', sub: '#' },
  { row: 0, xU: 4, wU: 1, label: '4', sub: '$' },
  { row: 0, xU: 5, wU: 1, label: '5', sub: '%' },
  { row: 0, xU: 6, wU: 1, label: '6', sub: '^' },
  { row: 0, xU: 7, wU: 1, label: '7', sub: '&' },
  { row: 0, xU: 8, wU: 1, label: '8', sub: '*' },
  { row: 0, xU: 9, wU: 1, label: '9', sub: '(' },
  { row: 0, xU: 10, wU: 1, label: '0', sub: ')' },
  { row: 0, xU: 11, wU: 1, label: '-', sub: '_' },
  { row: 0, xU: 12, wU: 1, label: '=', sub: '+' },
  { row: 0, xU: 13, wU: 2, label: '←' },
  { row: 0, xU: 15, wU: 1, label: 'Del' },

  // Row 1 (16u total)
  { row: 1, xU: 0, wU: 1.5, label: 'Tab' },
  { row: 1, xU: 1.5, wU: 1, label: 'Q' },
  { row: 1, xU: 2.5, wU: 1, label: 'W' },
  { row: 1, xU: 3.5, wU: 1, label: 'E' },
  { row: 1, xU: 4.5, wU: 1, label: 'R' },
  { row: 1, xU: 5.5, wU: 1, label: 'T' },
  { row: 1, xU: 6.5, wU: 1, label: 'Y' },
  { row: 1, xU: 7.5, wU: 1, label: 'U' },
  { row: 1, xU: 8.5, wU: 1, label: 'I' },
  { row: 1, xU: 9.5, wU: 1, label: 'O' },
  { row: 1, xU: 10.5, wU: 1, label: 'P' },
  { row: 1, xU: 11.5, wU: 1, label: '[', sub: '{' },
  { row: 1, xU: 12.5, wU: 1, label: ']', sub: '}' },
  { row: 1, xU: 13.5, wU: 1.5, label: '\\', sub: '|' },
  { row: 1, xU: 15, wU: 1, label: 'PgUp' },

  // Row 2 (16u total)
  { row: 2, xU: 0, wU: 1.75, label: 'Caps' },
  { row: 2, xU: 1.75, wU: 1, label: 'A' },
  { row: 2, xU: 2.75, wU: 1, label: 'S' },
  { row: 2, xU: 3.75, wU: 1, label: 'D' },
  { row: 2, xU: 4.75, wU: 1, label: 'F' },
  { row: 2, xU: 5.75, wU: 1, label: 'G' },
  { row: 2, xU: 6.75, wU: 1, label: 'H' },
  { row: 2, xU: 7.75, wU: 1, label: 'J' },
  { row: 2, xU: 8.75, wU: 1, label: 'K' },
  { row: 2, xU: 9.75, wU: 1, label: 'L' },
  { row: 2, xU: 10.75, wU: 1, label: ';', sub: ':' },
  { row: 2, xU: 11.75, wU: 1, label: "'", sub: '"' },
  { row: 2, xU: 12.75, wU: 2.25, label: 'Enter' },
  { row: 2, xU: 15, wU: 1, label: 'PgDn' },

  // Row 3 (15u keys + 1u blocker)
  { row: 3, xU: 0, wU: 2.25, label: '⇧ Shift' },
  { row: 3, xU: 2.25, wU: 1, label: 'Z' },
  { row: 3, xU: 3.25, wU: 1, label: 'X' },
  { row: 3, xU: 4.25, wU: 1, label: 'C' },
  { row: 3, xU: 5.25, wU: 1, label: 'V' },
  { row: 3, xU: 6.25, wU: 1, label: 'B' },
  { row: 3, xU: 7.25, wU: 1, label: 'N' },
  { row: 3, xU: 8.25, wU: 1, label: 'M' },
  { row: 3, xU: 9.25, wU: 1, label: ',', sub: '<' },
  { row: 3, xU: 10.25, wU: 1, label: '.', sub: '>' },
  { row: 3, xU: 11.25, wU: 1, label: '/', sub: '?' },
  { row: 3, xU: 12.25, wU: 1.75, label: '⇧ Shift' },
  { row: 3, xU: 14, wU: 1, label: '↑' },

  // Row 4 (12.5u main + 0.5u blocker + 3u arrows)
  { row: 4, xU: 0, wU: 1.25, label: 'Ctrl' },
  { row: 4, xU: 1.25, wU: 1.25, label: 'Win' },
  { row: 4, xU: 2.5, wU: 1.25, label: 'Alt' },
  { row: 4, xU: 3.75, wU: 6.25, label: '—' },
  { row: 4, xU: 10, wU: 1.25, label: 'Fn' },
  { row: 4, xU: 11.25, wU: 1.25, label: 'Ctrl' },
  { row: 4, xU: 13, wU: 1, label: '←' },
  { row: 4, xU: 14, wU: 1, label: '↓' },
  { row: 4, xU: 15, wU: 1, label: '→' },
];

const PITCH = 0.225;
const KEY_GAP = 0.022;
const BED_W = 16 * PITCH; // 3.60
const BED_H = 5 * PITCH; // 1.125

const _dummy = new THREE.Object3D();

function addRoundedRectPath(
  path: THREE.Path | THREE.Shape,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
}

/**
 * Outer keyboard silhouette with integrated upper-left lanyard lug & pill cutout.
 */
function createOuterChassisShape(): THREE.Shape {
  const halfW = BED_W / 2 + 0.14; // 1.94
  const topY = BED_H / 2 + 0.11; // 0.6725
  const botY = -(BED_H / 2 + 0.16); // -0.7225 (wider front chin bevel)
  const r = 0.048;

  // Integrated left-side strap ear spanning top portion of left edge
  const lugOutX = -halfW - 0.135;
  const lugTopY = topY - 0.02;
  const lugBotY = topY - 0.64;

  const shape = new THREE.Shape();
  shape.moveTo(-halfW + r, botY);
  shape.lineTo(halfW - r, botY);
  shape.quadraticCurveTo(halfW, botY, halfW, botY + r);
  shape.lineTo(halfW, topY - r);
  shape.quadraticCurveTo(halfW, topY, halfW - r, topY);
  shape.lineTo(-halfW - 0.04, topY);
  shape.quadraticCurveTo(lugOutX, topY, lugOutX, lugTopY - 0.055);
  shape.lineTo(lugOutX, lugBotY + 0.065);
  shape.quadraticCurveTo(lugOutX, lugBotY, -halfW, lugBotY - 0.04);
  shape.lineTo(-halfW, botY + r);
  shape.quadraticCurveTo(-halfW, botY, -halfW + r, botY);

  // Pill cutout inside the strap lug
  const slot = new THREE.Path();
  const sx = -halfW - 0.072;
  const sw = 0.048;
  const sy = lugBotY + 0.075;
  const sh = lugTopY - lugBotY - 0.14;
  addRoundedRectPath(slot, sx - sw / 2, sy, sw, sh, sw / 2);
  shape.holes.push(slot);

  return shape;
}

/**
 * Upper bezel frame around the recessed 65% keywell.
 */
function createTopBezelGeometry(): THREE.ExtrudeGeometry {
  const frameShape = createOuterChassisShape();

  const kwW = BED_W + 0.036;
  const kwH = BED_H + 0.036;
  const kwHole = new THREE.Path();
  // Clockwise hole inside counter-clockwise outer shape
  const x0 = -kwW / 2;
  const y0 = -kwH / 2;
  const x1 = kwW / 2;
  const y1 = kwH / 2;
  const kr = 0.025;
  kwHole.moveTo(x0 + kr, y0);
  kwHole.quadraticCurveTo(x0, y0, x0, y0 + kr);
  kwHole.lineTo(x0, y1 - kr);
  kwHole.quadraticCurveTo(x0, y1, x0 + kr, y1);
  kwHole.lineTo(x1 - kr, y1);
  kwHole.quadraticCurveTo(x1, y1, x1, y1 - kr);
  kwHole.lineTo(x1, y0 + kr);
  kwHole.quadraticCurveTo(x1, y0, x1 - kr, y0);
  kwHole.lineTo(x0 + kr, y0);
  frameShape.holes.push(kwHole);

  return new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 16,
  });
}

/**
 * Procedural 2048x768 Keycap Legend & Top-Dish Texture Atlas.
 */
function createKeycapAtlasTexture(maxAnisotropy: number): {
  texture: THREE.CanvasTexture;
  uvRects: [number, number, number, number][];
} {
  const width = 2048;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const uvRects: [number, number, number, number][] = [];

  if (ctx) {
    // Base deep stealth matte PBT tone (also sampled at (0,0) for keycap side skirts)
    ctx.fillStyle = '#0D0D10';
    ctx.fillRect(0, 0, width, height);

    const atlasOriginX = 48;
    const atlasOriginY = 48;
    const unitPx = 120; // 16 * 120 = 1920 <= 2048 - 96
    const rowPx = 132; // 5 * 132 = 660 <= 768 - 96

    for (const key of KEY_LAYOUT) {
      const px = atlasOriginX + key.xU * unitPx + 5;
      const py = atlasOriginY + key.row * rowPx + 5;
      const pw = key.wU * unitPx - 10;
      const ph = rowPx - 12;

      // Deep matte PBT micro-dish gradient on each keycap top
      const grad = ctx.createLinearGradient(px, py, px, py + ph);
      grad.addColorStop(0, '#18191E');
      grad.addColorStop(0.55, '#111216');
      grad.addColorStop(1, '#0C0C0F');
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, pw, ph);

      // Subtle top inner rim highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);

      // Crisp off-white / cream key legends
      ctx.fillStyle = '#F7F8FA';
      ctx.textBaseline = 'middle';

      if (key.label === '—') {
        // Spacebar horizontal light bar
        ctx.fillStyle = '#EEF0F5';
        ctx.beginPath();
        ctx.roundRect(px + pw / 2 - 42, py + ph / 2 - 4, 84, 8, 4);
        ctx.fill();
      } else if (key.sub) {
        ctx.font = '600 26px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${key.label}  ${key.sub}`, px + pw / 2, py + ph / 2);
      } else if (key.wU >= 1.25 || key.label.length > 1) {
        const fontSize = key.label.length > 4 ? 22 : 25;
        ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(key.label, px + pw / 2, py + ph / 2);
      } else {
        ctx.font = '700 32px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(key.label, px + pw / 2, py + ph / 2);
      }

      // Convert pixel rect to Three.js UV rect (Canvas y=0 is top -> UV v=1)
      const u0 = (px + 2) / width;
      const u1 = (px + pw - 2) / width;
      const v1 = 1 - (py + 2) / height;
      const v0 = 1 - (py + ph - 2) / height;
      uvRects.push([u0, v0, u1, v1]);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return { texture, uvRects };
}

/**
 * Procedural rainbow RGB diffuser plate texture matching the underglow gradient.
 */
function createRgbPlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 384;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0.0, '#FF8800');
    grad.addColorStop(0.14, '#FFEA00');
    grad.addColorStop(0.32, '#4AFF1F');
    grad.addColorStop(0.52, '#00EEFF');
    grad.addColorStop(0.72, '#1F6EFF');
    grad.addColorStop(0.88, '#AA1FFF');
    grad.addColorStop(1.0, '#FF1C96');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle glow intensification along horizontal & vertical key gaps
    const unitPx = width / 16;
    const rowPx = height / 5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 4;
    for (const key of KEY_LAYOUT) {
      const kx = key.xU * unitPx + 2;
      const ky = key.row * rowPx + 2;
      const kw = key.wU * unitPx - 4;
      const kh = rowPx - 4;
      ctx.strokeRect(kx, ky, kw, kh);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a single merged BufferGeometry of all 68 sculpted trapezoidal/dished keycaps.
 */
function createMergedKeycapsGeometry(
  uvRects: [number, number, number, number][]
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let vertOffset = 0;

  const pushTri = (a: number, b: number, c: number) => {
    indices.push(vertOffset + a, vertOffset + b, vertOffset + c);
  };
  const pushQuad = (a: number, b: number, c: number, d: number) => {
    pushTri(a, b, c);
    pushTri(a, c, d);
  };

  KEY_LAYOUT.forEach((key, idx) => {
    const cx = -BED_W / 2 + (key.xU + key.wU / 2) * PITCH;
    const cy = BED_H / 2 - (key.row + 0.5) * PITCH;

    const bw = (key.wU * PITCH - KEY_GAP) * 0.5;
    const bh = (PITCH - KEY_GAP) * 0.5;
    const tw = Math.max(bw - 0.026, 0.025);
    const th = Math.max(bh - 0.03, 0.025);

    const zBot = 0;
    const zTopEdge = 0.088;
    const zTopDish = 0.077; // subtle sculpted finger dish along center

    // Row sculpt profile tilt for realistic OEM curvature
    const rowTilt = (2 - key.row) * 0.008;

    // Top 3x2 grid (6 vertices) so every keycap has a subtle concave finger scoop
    // Bottom 4 corners (vertices 0..3)
    const p: [number, number, number][] = [
      [cx - bw, cy - bh, zBot], // 0: BL
      [cx + bw, cy - bh, zBot], // 1: BR
      [cx + bw, cy + bh, zBot], // 2: TR
      [cx - bw, cy + bh, zBot], // 3: TL
      // Top sculpted rim + center dish (vertices 4..9)
      [cx - tw, cy - th, zTopEdge - rowTilt], // 4: top BL
      [cx, cy - th, zTopDish - rowTilt], // 5: top B-mid
      [cx + tw, cy - th, zTopEdge - rowTilt], // 6: top BR
      [cx + tw, cy + th, zTopEdge + rowTilt], // 7: top TR
      [cx, cy + th, zTopDish + rowTilt], // 8: top T-mid
      [cx - tw, cy + th, zTopEdge + rowTilt], // 9: top TL
    ];

    const [u0, v0, u1, v1] = uvRects[idx];
    const uMid = (u0 + u1) * 0.5;
    const skirtU = 0.005;
    const skirtV = 0.005;

    // Emit separate vertices for top face (clean legend UVs) & side skirts (clean dark UVs)
    // Top face vertices [0..5]
    const topIdx = [4, 5, 6, 7, 8, 9];
    const topUvs: [number, number][] = [
      [u0, v0],
      [uMid, v0],
      [u1, v0],
      [u1, v1],
      [uMid, v1],
      [u0, v1],
    ];
    for (let k = 0; k < 6; k++) {
      const v = p[topIdx[k]];
      positions.push(v[0], v[1], v[2]);
      uvs.push(topUvs[k][0], topUvs[k][1]);
    }
    pushQuad(0, 1, 4, 5);
    pushQuad(1, 2, 3, 4);

    // Side skirts [6..19] using clean matte skirt UV
    const addSkirtQuad = (i0: number, i1: number, i2: number, i3: number) => {
      const base = positions.length / 3 - vertOffset;
      for (const pi of [i0, i1, i2, i3]) {
        positions.push(p[pi][0], p[pi][1], p[pi][2]);
        uvs.push(skirtU, skirtV);
      }
      pushQuad(base, base + 1, base + 2, base + 3);
    };

    const addSkirtTri = (i0: number, i1: number, i2: number) => {
      const base = positions.length / 3 - vertOffset;
      for (const pi of [i0, i1, i2]) {
        positions.push(p[pi][0], p[pi][1], p[pi][2]);
        uvs.push(skirtU, skirtV);
      }
      pushTri(base, base + 1, base + 2);
    };

    // Front wall (0 -> 1 -> 6 -> 5 -> 4)
    addSkirtTri(0, 1, 5);
    addSkirtTri(0, 5, 4);
    addSkirtTri(1, 6, 5);
    // Right wall
    addSkirtQuad(1, 2, 7, 6);
    // Rear wall (2 -> 3 -> 9 -> 8 -> 7)
    addSkirtTri(2, 3, 8);
    addSkirtTri(2, 8, 7);
    addSkirtTri(3, 9, 8);
    // Left wall
    addSkirtQuad(3, 0, 4, 9);

    vertOffset = positions.length / 3;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Stylized metallic shark-fin emblem geometry for the bottom-right blocker pocket.
 */
function createSharkFinGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.045, -0.042);
  s.quadraticCurveTo(-0.015, 0.025, 0.042, 0.052);
  s.quadraticCurveTo(0.025, 0.005, 0.036, -0.042);
  s.quadraticCurveTo(0.008, -0.018, -0.045, -0.042);

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
}

export function HeroSculpture3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 180);
    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 40);
    camera.position.set(0, -0.05, 5.65);
    renderer.setSize(width, height, false);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const keyLight = new THREE.DirectionalLight(0xfff4d8, 2.3);
    keyLight.position.set(4.5, 6.2, 3.4);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xf6f0d8, 0x070604, 0.65);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xfaf6a5, 1.05);
    rimLight.position.set(-4.5, -2.8, -1.8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const areaLight = new THREE.RectAreaLight(0xfaf6a5, 2.8, 5, 2.2);
      areaLight.position.set(0, 3.8, 3.2);
      areaLight.lookAt(0, 0, 0);
      scene.add(areaLight);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { texture: keycapAtlasTex, uvRects } = createKeycapAtlasTexture(maxAniso);
    const rgbPlateTex = createRgbPlateTexture(maxAniso);

    const disposables: { dispose: () => void }[] = [
      envTarget.texture,
      envTarget,
      keycapAtlasTex,
      rgbPlateTex,
    ];

    const chassisMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#09090B'),
      metalness: 0.08,
      roughness: 0.66,
      clearcoat: 0.06,
      clearcoatRoughness: 0.55,
      envMapIntensity: 0.28,
    });

    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0B0B0E'),
      metalness: 0.1,
      roughness: 0.62,
      clearcoat: 0.08,
      clearcoatRoughness: 0.5,
      envMapIntensity: 0.32,
    });

    const keycapMat = new THREE.MeshPhysicalMaterial({
      map: keycapAtlasTex,
      metalness: 0.06,
      roughness: 0.52,
      clearcoat: 0.08,
      clearcoatRoughness: 0.45,
      envMapIntensity: 0.35,
    });

    const rgbPlateMat = new THREE.MeshBasicMaterial({
      map: rgbPlateTex,
      toneMapped: false,
    });

    const rgbHaloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFFFFF'),
      toneMapped: false,
    });

    const switchStemMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1A1B20'),
      metalness: 0.12,
      roughness: 0.45,
    });

    const badgeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#646872'),
      metalness: 0.86,
      roughness: 0.26,
    });

    disposables.push(
      chassisMat,
      bezelMat,
      keycapMat,
      rgbPlateMat,
      rgbHaloMat,
      switchStemMat,
      badgeMat
    );

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const keyboardGroup = new THREE.Group();
    // Front-facing reference angle with subtle ergonomic tilt so bevels & RGB glow read clearly
    keyboardGroup.rotation.set(-0.2, 0.04, 0);
    keyboardGroup.position.set(0.05, 0.02, 0);
    rootGroup.add(keyboardGroup);

    // 1. Lower solid anodized chassis + left lanyard lug
    const chassisGeo = new THREE.ExtrudeGeometry(createOuterChassisShape(), {
      depth: 0.125,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.position.z = -0.09;
    keyboardGroup.add(chassisMesh);
    disposables.push(chassisGeo);

    // 2. Upper perimeter bezel forming recessed keywell cavity
    const topBezelGeo = createTopBezelGeometry();
    const topBezelMesh = new THREE.Mesh(topBezelGeo, bezelMat);
    topBezelMesh.position.z = 0.036;
    keyboardGroup.add(topBezelMesh);
    disposables.push(topBezelGeo);

    // 3. Recessed vivid RGB underglow backplate flush beneath keycaps
    const rgbPlaneGeo = new THREE.PlaneGeometry(BED_W + 0.02, BED_H + 0.02);
    const rgbPlaneMesh = new THREE.Mesh(rgbPlaneGeo, rgbPlateMat);
    rgbPlaneMesh.position.z = 0.068;
    keyboardGroup.add(rgbPlaneMesh);
    disposables.push(rgbPlaneGeo);

    // 3b. Per-key luminous RGB diffuser collars rising right to the keycap skirts
    const haloGeo = new THREE.BoxGeometry(1, PITCH - 0.014, 0.016);
    const haloMesh = new THREE.InstancedMesh(haloGeo, rgbHaloMat, KEY_LAYOUT.length);
    const haloColor = new THREE.Color();
    KEY_LAYOUT.forEach((key, idx) => {
      const cx = -BED_W / 2 + (key.xU + key.wU / 2) * PITCH;
      const cy = BED_H / 2 - (key.row + 0.5) * PITCH;
      _dummy.position.set(cx, cy, 0.074);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(key.wU * PITCH - 0.014, 1, 1);
      _dummy.updateMatrix();
      haloMesh.setMatrixAt(idx, _dummy.matrix);

      // Map xU in [0..16] across warm orange -> yellow -> green -> cyan -> blue -> magenta
      const t = (key.xU + key.wU * 0.5) / 16;
      const hue = THREE.MathUtils.lerp(0.08, 0.88, t);
      haloColor.setHSL(hue, 0.96, 0.54);
      haloMesh.setColorAt(idx, haloColor);
    });
    haloMesh.instanceMatrix.needsUpdate = true;
    if (haloMesh.instanceColor) haloMesh.instanceColor.needsUpdate = true;
    haloMesh.computeBoundingSphere();
    keyboardGroup.add(haloMesh);
    disposables.push(haloGeo);

    // 4. Instanced mechanical switch housings on the RGB plate (visible during hover lift)
    const stemGeo = new THREE.BoxGeometry(0.11, 0.11, 0.055);
    const stemMesh = new THREE.InstancedMesh(stemGeo, switchStemMat, KEY_LAYOUT.length);
    KEY_LAYOUT.forEach((key, idx) => {
      const cx = -BED_W / 2 + (key.xU + key.wU / 2) * PITCH;
      const cy = BED_H / 2 - (key.row + 0.5) * PITCH;
      _dummy.position.set(cx, cy, 0.095);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      stemMesh.setMatrixAt(idx, _dummy.matrix);
    });
    stemMesh.instanceMatrix.needsUpdate = true;
    stemMesh.computeBoundingSphere();
    keyboardGroup.add(stemMesh);
    disposables.push(stemGeo);

    // 5. Blocker separators (shark-fin blocker at row 3 col 15 + 0.5u bottom-row blocker)
    const rightBlockerGeo = new THREE.BoxGeometry(PITCH - 0.008, PITCH - 0.008, 0.06);
    const rightBlocker = new THREE.Mesh(rightBlockerGeo, bezelMat);
    rightBlocker.position.set(-BED_W / 2 + 15.5 * PITCH, BED_H / 2 - 3.5 * PITCH, 0.094);
    keyboardGroup.add(rightBlocker);
    disposables.push(rightBlockerGeo);

    const botBlockerGeo = new THREE.BoxGeometry(0.5 * PITCH - 0.006, PITCH - 0.008, 0.06);
    const botBlocker = new THREE.Mesh(botBlockerGeo, bezelMat);
    botBlocker.position.set(-BED_W / 2 + 12.75 * PITCH, BED_H / 2 - 4.5 * PITCH, 0.094);
    keyboardGroup.add(botBlocker);
    disposables.push(botBlockerGeo);

    // Brushed metallic shark-fin emblem in the bottom-right blocker
    const badgeGeo = createSharkFinGeometry();
    const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
    badgeMesh.position.set(-BED_W / 2 + 15.5 * PITCH, BED_H / 2 - 3.5 * PITCH, 0.125);
    keyboardGroup.add(badgeMesh);
    disposables.push(badgeGeo);

    // 6. Merged sculpted 68-keycap bed (lifts gently on hover to reveal RGB switches)
    const keycapsGeo = createMergedKeycapsGeometry(uvRects);
    const keycapsMesh = new THREE.Mesh(keycapsGeo, keycapMat);
    const baseKeycapsZ = 0.082;
    keycapsMesh.position.z = baseKeycapsZ;
    keyboardGroup.add(keycapsMesh);
    disposables.push(keycapsGeo);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let dragVelocityY = 0;
    let dragVelocityX = 0;
    let isDragging = false;
    let isHovering = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let explodeAmount = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const normX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const normY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTargetX = THREE.MathUtils.clamp(normY * 0.28, -0.34, 0.34);
      pointerTargetY = THREE.MathUtils.clamp(normX * 0.42, -0.48, 0.48);

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        dragVelocityY += dx * 0.013;
        dragVelocityX += dy * 0.008;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handlePointerEnter = () => {
      isHovering = true;
    };

    const handlePointerLeave = () => {
      isHovering = false;
    };

    const handleResize = () => {
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    container.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('resize', handleResize);

    let lastTime = performance.now();
    const startTime = lastTime;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      dragVelocityY = THREE.MathUtils.damp(dragVelocityY, 0, 4.5, delta);
      dragVelocityX = THREE.MathUtils.damp(dragVelocityX, 0, 4.5, delta);
      explodeAmount = THREE.MathUtils.damp(explodeAmount, isHovering ? 1 : 0, 6.5, delta);

      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        pointerTargetX + dragVelocityX + Math.sin(elapsed * 0.5) * 0.04,
        5.5,
        delta
      );
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        pointerTargetY + dragVelocityY + Math.cos(elapsed * 0.4) * 0.08,
        5.5,
        delta
      );

      keyboardGroup.position.y = 0.02 + Math.sin(elapsed * 1.1) * 0.045;
      keycapsMesh.position.z = baseKeycapsZ + explodeAmount * 0.11;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full aspect-[16/9] cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    />
  );
}
