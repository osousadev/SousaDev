import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ProjectLogoVariant = 'nuvio' | 'inovamind' | 'petroleiro' | 'alergia';

export interface ProjectLogo3DProps {
  variant: ProjectLogoVariant;
  className?: string;
}

const _dummy = new THREE.Object3D();

function normalizeGeometryUvs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return;
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  if (!pos || !uv) return;

  const sizeX = Math.max(box.max.x - box.min.x, 1e-4);
  const sizeY = Math.max(box.max.y - box.min.y, 1e-4);

  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - box.min.x) / sizeX;
    const v = (pos.getY(i) - box.min.y) / sizeY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

function createNuvioGradientTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(40, 40, 470, 470);
    grad.addColorStop(0.0, '#19EAFF');
    grad.addColorStop(0.45, '#2A8BFF');
    grad.addColorStop(0.82, '#625BFF');
    grad.addColorStop(1.0, '#8C52FF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCoreFlareTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.18, 'rgba(130, 240, 255, 0.92)');
    grad.addColorStop(0.45, 'rgba(14, 165, 233, 0.42)');
    grad.addColorStop(1.0, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle horizontal optical lens streak matching the brain logo flare
    const streak = ctx.createLinearGradient(8, 128, 248, 128);
    streak.addColorStop(0.0, 'rgba(56, 189, 248, 0)');
    streak.addColorStop(0.35, 'rgba(125, 211, 252, 0.35)');
    streak.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    streak.addColorStop(0.65, 'rgba(125, 211, 252, 0.35)');
    streak.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = streak;
    ctx.fillRect(8, 122, 240, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildNuvioLogo(
  maxAnisotropy: number,
  disposables: { dispose: () => void }[]
): { group: THREE.Group; orb: THREE.Mesh } {
  const group = new THREE.Group();

  // Puffy 3-lobe cloud silhouette matching the Nuvio emblem
  const cloudShape = new THREE.Shape();
  cloudShape.moveTo(-0.78, -0.52);
  cloudShape.lineTo(0.76, -0.52);
  cloudShape.bezierCurveTo(1.22, -0.52, 1.36, 0.14, 0.92, 0.34);
  cloudShape.bezierCurveTo(0.86, 0.44, 0.72, 0.48, 0.62, 0.46);
  cloudShape.bezierCurveTo(0.56, 0.98, -0.26, 1.12, -0.58, 0.62);
  cloudShape.bezierCurveTo(-0.76, 0.66, -1.04, 0.48, -1.06, 0.22);
  cloudShape.bezierCurveTo(-1.32, 0.08, -1.26, -0.52, -0.78, -0.52);

  const cloudGeo = new THREE.ExtrudeGeometry(cloudShape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 28,
  });
  cloudGeo.center();
  normalizeGeometryUvs(cloudGeo);

  const gradTex = createNuvioGradientTexture(maxAnisotropy);
  const cloudMat = new THREE.MeshPhysicalMaterial({
    map: gradTex,
    emissiveMap: gradTex,
    emissive: new THREE.Color('#1B4DFF'),
    emissiveIntensity: 0.28,
    metalness: 0.16,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  cloudMesh.position.set(-0.08, -0.08, 0);
  group.add(cloudMesh);

  // Bold inset/relief 'N' letterform passing cleanly through the cloud center
  const w = 0.46;
  const h = 0.56;
  const t = 0.13;
  const nShape = new THREE.Shape();
  nShape.moveTo(-w / 2, -h / 2);
  nShape.lineTo(-w / 2, h / 2);
  nShape.lineTo(-w / 2 + t, h / 2);
  nShape.lineTo(w / 2 - t, -h / 2 + t * 1.45);
  nShape.lineTo(w / 2 - t, h / 2);
  nShape.lineTo(w / 2, h / 2);
  nShape.lineTo(w / 2, -h / 2);
  nShape.lineTo(w / 2 - t, -h / 2);
  nShape.lineTo(-w / 2 + t, h / 2 - t * 1.45);
  nShape.lineTo(-w / 2 + t, -h / 2);
  nShape.closePath();

  const nGeo = new THREE.ExtrudeGeometry(nShape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  nGeo.center();

  const nMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#090D18'),
    metalness: 0.35,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const nMesh = new THREE.Mesh(nGeo, nMat);
  nMesh.position.set(-0.08, -0.14, 0);
  group.add(nMesh);

  // Floating glowing cyan dot at upper-right shoulder
  const orbGeo = new THREE.SphereGeometry(0.21, 32, 24);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#35F3FF'),
    emissive: new THREE.Color('#00D8FF'),
    emissiveIntensity: 0.85,
    metalness: 0.12,
    roughness: 0.16,
    clearcoat: 0.95,
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.position.set(1.04, 0.78, 0.12);
  group.add(orb);

  group.scale.setScalar(0.95);
  disposables.push(cloudGeo, gradTex, cloudMat, nGeo, nMat, orbGeo, orbMat);

  return { group, orb };
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildInovamindBrain(disposables: { dispose: () => void }[]): {
  group: THREE.Group;
  flare: THREE.Sprite;
} {
  const group = new THREE.Group();
  const rand = mulberry32(2026);
  const nodes: THREE.Vector3[] = [];

  // 1. Left & Right cerebral cortex hemispheres (side profile: X = front(-)/back(+), Y = vertical)
  const cortexCount = 128;
  for (let i = 0; i < cortexCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // Golden-angle spherical distribution shaped into anatomical brain lobes
    const u = (i + 0.5) / cortexCount;
    const phi = Math.acos(1 - 2 * u);
    const theta = i * 2.3999632;

    let nx = Math.sin(phi) * Math.cos(theta);
    let ny = Math.cos(phi);
    let nz = Math.abs(Math.sin(phi) * Math.sin(theta)); // outward for each hemisphere

    // Slight gyri/sulci cortical undulation
    const ridge = 1 + 0.06 * Math.sin(nx * 9.0 + ny * 7.0);
    // Frontal taper (negative X) & rounded occipital (positive X)
    const frontTaper = nx < 0 ? 0.92 : 1.04;
    const temporalBulge = ny < -0.1 && nx > -0.45 && nx < 0.35 ? 1.12 : 1.0;

    const px = nx * 1.18 * frontTaper * ridge;
    let py = ny * 0.84 * ridge + 0.14;
    // Flatten base slightly like ventral temporal surface
    if (py < -0.22) {
      py = -0.22 + (py + 0.22) * 0.45;
    }
    const pz = side * (0.09 + nz * 0.62 * temporalBulge * ridge);
    nodes.push(new THREE.Vector3(px, py, pz));
  }

  // 2. Cerebellum tuck (lower-posterior right)
  for (let i = 0; i < 24; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const a = (i / 24) * Math.PI * 2;
    const r = 0.26 + rand() * 0.14;
    const px = 0.56 + Math.cos(a) * r * 1.15;
    const py = -0.34 + Math.sin(a) * r * 0.72;
    const pz = side * (0.1 + rand() * 0.34);
    nodes.push(new THREE.Vector3(px, py, pz));
  }

  // 3. Brainstem descending diagonally
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const px = 0.16 + t * 0.22 + (rand() - 0.5) * 0.1;
    const py = -0.32 - t * 0.46;
    const pz = (rand() - 0.5) * 0.18;
    nodes.push(new THREE.Vector3(px, py, pz));
  }

  // Build nearest-neighbor synaptic edge network
  const linePositions: number[] = [];
  const edgeSet = new Set<string>();

  for (let i = 0; i < nodes.length; i++) {
    const dists: { idx: number; d: number }[] = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const d = nodes[i].distanceToSquared(nodes[j]);
      if (d < 0.42) dists.push({ idx: j, d });
    }
    dists.sort((a, b) => a.d - b.d);
    const maxLinks = 4;
    for (let k = 0; k < Math.min(maxLinks, dists.length); k++) {
      const j = dists[k].idx;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        linePositions.push(
          nodes[i].x,
          nodes[i].y,
          nodes[i].z,
          nodes[j].x,
          nodes[j].y,
          nodes[j].z
        );
      }
    }
  }

  // Inner core filaments radiating from synaptic center
  const coreOrigin = new THREE.Vector3(-0.04, 0.02, 0);
  for (let i = 0; i < nodes.length; i += 6) {
    linePositions.push(coreOrigin.x, coreOrigin.y, coreOrigin.z, nodes[i].x, nodes[i].y, nodes[i].z);
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#38BDF8'),
    transparent: true,
    opacity: 0.65,
  });
  const networkLines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(networkLines);

  // Glowing synaptic node spheres (InstancedMesh)
  const nodeGeo = new THREE.SphereGeometry(1, 12, 10);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#FFFFFF'),
    toneMapped: false,
  });
  const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodes.length);
  const nodeColor = new THREE.Color();

  nodes.forEach((pt, idx) => {
    const scale = 0.024 + (idx % 5 === 0 ? 0.018 : 0.008);
    _dummy.position.copy(pt);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    nodeMesh.setMatrixAt(idx, _dummy.matrix);

    if (idx % 7 === 0) {
      nodeColor.set('#E0F7FF');
    } else if (idx % 3 === 0) {
      nodeColor.set('#38E8FF');
    } else {
      nodeColor.set('#0EA5E9');
    }
    nodeMesh.setColorAt(idx, nodeColor);
  });
  nodeMesh.instanceMatrix.needsUpdate = true;
  if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
  nodeMesh.computeBoundingSphere();
  group.add(nodeMesh);

  // Radiant core synaptic flare
  const flareTex = createCoreFlareTexture();
  const flareMat = new THREE.SpriteMaterial({
    map: flareTex,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.95,
  });
  const flare = new THREE.Sprite(flareMat);
  flare.position.copy(coreOrigin);
  flare.scale.set(1.55, 1.35, 1);
  group.add(flare);

  // Initial iconic side-3/4 orientation matching the reference brain logo
  group.rotation.set(0.08, -0.22, 0);
  group.scale.setScalar(0.95);
  disposables.push(lineGeo, lineMat, nodeGeo, nodeMat, flareTex, flareMat);

  return { group, flare };
}

function createEmeraldSurfaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0.0, '#00964B');
    grad.addColorStop(0.5, '#008241');
    grad.addColorStop(1.0, '#006834');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildPetroleiroEmblem(
  maxAnisotropy: number,
  disposables: { dispose: () => void }[]
): { group: THREE.Group; topHoop: THREE.Mesh; botHoop: THREE.Mesh; accentBar: THREE.Mesh } {
  const group = new THREE.Group();

  // 1. Primary Silhouette: Sculpted 55-gallon drum body via LatheGeometry (no text)
  const rBody = 0.62;
  const rRecess = 0.56;
  const halfH = 0.86;
  const drumProfile = [
    new THREE.Vector2(0.0, -halfH + 0.05),
    new THREE.Vector2(rRecess, -halfH + 0.05),
    new THREE.Vector2(rRecess, -halfH),
    new THREE.Vector2(rBody, -halfH),
    new THREE.Vector2(rBody + 0.015, -halfH + 0.04),
    new THREE.Vector2(rBody, -halfH + 0.08),
    new THREE.Vector2(rBody, halfH - 0.08),
    new THREE.Vector2(rBody + 0.015, halfH - 0.04),
    new THREE.Vector2(rBody, halfH),
    new THREE.Vector2(rRecess, halfH),
    new THREE.Vector2(rRecess, halfH - 0.05),
    new THREE.Vector2(0.0, halfH - 0.05),
  ];

  const drumGeo = new THREE.LatheGeometry(drumProfile, 48);
  const emeraldTex = createEmeraldSurfaceTexture(maxAnisotropy);
  const drumMat = new THREE.MeshPhysicalMaterial({
    map: emeraldTex,
    emissive: new THREE.Color('#004A24'),
    emissiveIntensity: 0.16,
    metalness: 0.18,
    roughness: 0.28,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
  });

  const drumMesh = new THREE.Mesh(drumGeo, drumMat);
  group.add(drumMesh);

  // 2. Brushed Golden-Yellow Structural Material (hoops, chimes, bungs & brand accent)
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F7C61D'),
    emissive: new THREE.Color('#8A6200'),
    emissiveIntensity: 0.14,
    metalness: 0.68,
    roughness: 0.22,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });

  // Top & Bottom Structural Rolling Hoops
  const hoopGeo = new THREE.TorusGeometry(rBody + 0.02, 0.042, 18, 56);
  hoopGeo.rotateX(Math.PI / 2);

  const topHoop = new THREE.Mesh(hoopGeo, goldMat);
  topHoop.position.y = 0.28;
  group.add(topHoop);

  const botHoop = new THREE.Mesh(hoopGeo, goldMat);
  botHoop.position.y = -0.28;
  group.add(botHoop);

  // 3. Top & Bottom Rolled Rim Chimes
  const chimeGeo = new THREE.TorusGeometry(rBody - 0.01, 0.032, 16, 56);
  chimeGeo.rotateX(Math.PI / 2);

  const topChime = new THREE.Mesh(chimeGeo, goldMat);
  topChime.position.y = halfH - 0.02;
  group.add(topChime);

  const botChime = new THREE.Mesh(chimeGeo, goldMat);
  botChime.position.y = -halfH + 0.02;
  group.add(botChime);

  // 4. Recessed Dark Emerald Top Deck Disc + Machined Golden Bung Caps (2" & 3/4")
  const deckGeo = new THREE.CylinderGeometry(rRecess - 0.01, rRecess - 0.01, 0.025, 48);
  const deckMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#02381D'),
    metalness: 0.45,
    roughness: 0.42,
  });
  const topDeck = new THREE.Mesh(deckGeo, deckMat);
  topDeck.position.y = halfH - 0.05;
  group.add(topDeck);

  const largeBungGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.065, 24);
  const largeBung = new THREE.Mesh(largeBungGeo, goldMat);
  largeBung.position.set(0.24, halfH - 0.015, 0.18);
  group.add(largeBung);

  const smallBungGeo = new THREE.CylinderGeometry(0.052, 0.06, 0.055, 20);
  const smallBung = new THREE.Mesh(smallBungGeo, goldMat);
  smallBung.position.set(-0.26, halfH - 0.02, -0.14);
  group.add(smallBung);

  // 5. Concentric Swept Golden Accent Bar curving flush around the lower-front barrel belly (no text)
  const arcShape = new THREE.Shape();
  const rInner = rBody - 0.005;
  const rOuter = rBody + 0.022;
  const startA = Math.PI * 0.34;
  const endA = Math.PI * 0.56;
  arcShape.absarc(0, 0, rOuter, startA, endA, false);
  arcShape.absarc(0, 0, rInner, endA, startA, true);
  arcShape.closePath();

  const accentGeo = new THREE.ExtrudeGeometry(arcShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 24,
  });
  accentGeo.rotateX(Math.PI / 2);
  const accentBar = new THREE.Mesh(accentGeo, goldMat);
  accentBar.position.set(0, -0.53, 0);
  group.add(accentBar);

  // Tilted 3/4 isometric-style angle so both drum silhouette and top bung deck read cleanly
  group.rotation.set(0.32, -0.38, -0.06);
  group.scale.setScalar(0.96);

  disposables.push(
    drumGeo,
    emeraldTex,
    drumMat,
    goldMat,
    hoopGeo,
    chimeGeo,
    deckGeo,
    deckMat,
    largeBungGeo,
    smallBungGeo,
    accentGeo
  );

  return { group, topHoop, botHoop, accentBar };
}

function buildAlergiaLogo(disposables: { dispose: () => void }[]): {
  group: THREE.Group;
  emeraldDot: THREE.Mesh;
  leafMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const offsetX = -0.22;

  // 1. Primary Silhouette: Geometric lowercase 'a' with integrated leaf negative-space counter
  const aShape = new THREE.Shape();
  aShape.moveTo(0.0, 0.78);
  aShape.bezierCurveTo(-0.44, 0.78, -0.78, 0.44, -0.78, 0.0);
  aShape.bezierCurveTo(-0.78, -0.44, -0.46, -0.76, -0.04, -0.76);
  aShape.quadraticCurveTo(0.16, -0.76, 0.25, -0.63);
  aShape.quadraticCurveTo(0.29, -0.75, 0.40, -0.76);
  aShape.lineTo(0.68, -0.76);
  aShape.quadraticCurveTo(0.78, -0.76, 0.78, -0.66);
  aShape.lineTo(0.78, 0.0);
  aShape.bezierCurveTo(0.78, 0.44, 0.44, 0.78, 0.0, 0.78);

  const leafHole = new THREE.Path();
  leafHole.moveTo(-0.33, -0.31);
  leafHole.bezierCurveTo(-0.45, 0.14, -0.10, 0.44, 0.35, 0.35);
  leafHole.bezierCurveTo(0.43, -0.12, 0.08, -0.42, -0.33, -0.31);
  aShape.holes.push(leafHole);

  const aGeo = new THREE.ExtrudeGeometry(aShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.042,
    bevelSegments: 5,
    curveSegments: 36,
  });
  aGeo.translate(offsetX, 0, -0.17);

  const navyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#13223D'),
    emissive: new THREE.Color('#0C1B36'),
    emissiveIntensity: 0.28,
    metalness: 0.32,
    roughness: 0.20,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const aMesh = new THREE.Mesh(aGeo, navyMat);
  group.add(aMesh);

  // 2. Secondary Silhouette: Sculpted porcelain-white botanical leaf inlay framed inside the 'a'
  const leafInlay = new THREE.Shape();
  leafInlay.moveTo(-0.335, -0.315);
  leafInlay.bezierCurveTo(0.08, -0.425, 0.435, -0.12, 0.355, 0.355);
  leafInlay.bezierCurveTo(-0.10, 0.445, -0.455, 0.14, -0.335, -0.315);

  const leafGeo = new THREE.ExtrudeGeometry(leafInlay, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 32,
  });
  leafGeo.translate(offsetX, 0, -0.11);

  const leafMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F3F8F6'),
    emissive: new THREE.Color('#CBE7DC'),
    emissiveIntensity: 0.22,
    metalness: 0.08,
    roughness: 0.26,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
  });
  const leafMesh = new THREE.Mesh(leafGeo, leafMat);
  group.add(leafMesh);

  // 3. Accent Detail: Curved midrib vein emerging seamlessly from the lower-left wall of the 'a'
  const veinShape = new THREE.Shape();
  veinShape.moveTo(-0.37, -0.32);
  veinShape.quadraticCurveTo(-0.18, -0.02, 0.115, 0.205);
  veinShape.quadraticCurveTo(0.155, 0.218, 0.145, 0.172);
  veinShape.quadraticCurveTo(-0.115, -0.075, -0.295, -0.38);
  veinShape.closePath();

  const veinGeo = new THREE.ExtrudeGeometry(veinShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 24,
  });
  veinGeo.translate(offsetX, 0, -0.14);

  const veinMesh = new THREE.Mesh(veinGeo, navyMat);
  group.add(veinMesh);

  // 4. Brand Signature Accent: Polished glowing emerald sphere dot at the lower-right foot
  const dotGeo = new THREE.SphereGeometry(0.225, 36, 28);
  const dotMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#00C482'),
    emissive: new THREE.Color('#008F5D'),
    emissiveIntensity: 0.42,
    metalness: 0.14,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.10,
  });
  const emeraldDot = new THREE.Mesh(dotGeo, dotMat);
  emeraldDot.position.set(1.13 + offsetX, -0.52, 0.04);
  group.add(emeraldDot);

  group.rotation.set(0.06, -0.14, 0);
  group.scale.setScalar(0.95);

  disposables.push(aGeo, navyMat, leafGeo, leafMat, veinGeo, dotGeo, dotMat);

  return { group, emeraldDot, leafMesh };
}

export function ProjectLogo3D({ variant, className = '' }: ProjectLogo3DProps) {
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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 240);
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 30);
    camera.position.set(0, 0, 5.1);
    renderer.setSize(width, height, false);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.5, 4.5, 5.5);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xc8ecff, 0x0a1020, 0.9);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rimLight.position.set(-4.0, -2.5, -3.0);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTarget.texture, envTarget];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let nuvioOrb: THREE.Mesh | null = null;
    let brainFlare: THREE.Sprite | null = null;
    let barrelTopHoop: THREE.Mesh | null = null;
    let barrelBotHoop: THREE.Mesh | null = null;
    let barrelAccent: THREE.Mesh | null = null;
    let alergiaDot: THREE.Mesh | null = null;
    let alergiaLeaf: THREE.Mesh | null = null;
    let subjectGroup: THREE.Group;

    if (variant === 'nuvio') {
      const built = buildNuvioLogo(maxAniso, disposables);
      subjectGroup = built.group;
      nuvioOrb = built.orb;
    } else if (variant === 'inovamind') {
      const built = buildInovamindBrain(disposables);
      subjectGroup = built.group;
      brainFlare = built.flare;
    } else if (variant === 'petroleiro') {
      const built = buildPetroleiroEmblem(maxAniso, disposables);
      subjectGroup = built.group;
      barrelTopHoop = built.topHoop;
      barrelBotHoop = built.botHoop;
      barrelAccent = built.accentBar;
    } else {
      const built = buildAlergiaLogo(disposables);
      subjectGroup = built.group;
      alergiaDot = built.emeraldDot;
      alergiaLeaf = built.leafMesh;
    }
    rootGroup.add(subjectGroup);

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
    let hoverLift = 0;
    let isVisible = true;
    let hasRenderedInitial = false;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const localX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const localY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTargetX = THREE.MathUtils.clamp(localY * 0.35, -0.45, 0.45);
        pointerTargetY = THREE.MathUtils.clamp(localX * 0.55, -0.65, 0.65);
      }

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        dragVelocityY += dx * 0.014;
        dragVelocityX += dy * 0.01;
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
      pointerTargetX = 0;
      pointerTargetY = 0;
    };

    const handleResize = () => {
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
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
        frameId = window.setTimeout(cb, 90);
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
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNext() {
      if (disposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (disposed) return;
      if (!isVisible && hasRenderedInitial) {
        frameId = window.setTimeout(tick, 220);
        return;
      }

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      dragVelocityY = THREE.MathUtils.damp(dragVelocityY, 0, 4.5, delta);
      dragVelocityX = THREE.MathUtils.damp(dragVelocityX, 0, 4.5, delta);
      hoverLift = THREE.MathUtils.damp(hoverLift, isHovering ? 1 : 0, 6.0, delta);

      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        pointerTargetX + dragVelocityX + Math.sin(elapsed * 0.55) * 0.06,
        5.5,
        delta
      );
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        pointerTargetY + dragVelocityY + Math.cos(elapsed * 0.45) * 0.16,
        5.5,
        delta
      );

      subjectGroup.position.y = Math.sin(elapsed * 1.2) * 0.045;
      const targetScale = 0.95 + hoverLift * 0.06;
      subjectGroup.scale.setScalar(THREE.MathUtils.damp(subjectGroup.scale.x, targetScale, 6.0, delta));

      if (nuvioOrb) {
        nuvioOrb.position.y = 0.78 + Math.sin(elapsed * 1.8) * 0.055 + hoverLift * 0.08;
      }
      if (brainFlare) {
        const pulse = 1 + Math.sin(elapsed * 2.2) * 0.08 + hoverLift * 0.12;
        brainFlare.scale.set(1.55 * pulse, 1.35 * pulse, 1);
      }
      if (barrelTopHoop && barrelBotHoop && barrelAccent) {
        const hoopScale = 1 + hoverLift * 0.04;
        barrelTopHoop.scale.setScalar(hoopScale);
        barrelBotHoop.scale.setScalar(hoopScale);
        barrelAccent.scale.setScalar(1 + hoverLift * 0.025);
      }
      if (alergiaDot && alergiaLeaf) {
        alergiaDot.position.y = -0.52 + Math.sin(elapsed * 1.9) * 0.04 + hoverLift * 0.07;
        alergiaDot.scale.setScalar(1 + hoverLift * 0.06);
        alergiaLeaf.scale.z = 1 + hoverLift * 0.14;
      }

      renderer.render(scene, camera);
      hasRenderedInitial = true;
      scheduleNext();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    tick();

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      container.removeEventListener('pointermove', handlePointerMove);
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
  }, [variant]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full cursor-grab active:cursor-grabbing select-none ${className}`}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    />
  );
}
