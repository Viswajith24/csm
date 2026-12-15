'use client';

import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';

/**
 * Hero + scroll-driven 3D bridge journey — a living cinematic world.
 *
 * The section is intentionally tall with a sticky viewport inside it, so the
 * 3D scene fills the very first viewport (it IS the hero, sky and all) and
 * scrolling then walks the character from the university, across the bridge,
 * to the corporate office. Scrolling back up reverses the progress: the
 * character smoothly turns around (yaw follows scroll direction) and walks
 * back towards college. He only walks while scroll progress is changing —
 * walk amplitude is driven by scroll velocity and eases to an idle stop.
 *
 * The world itself tells the story as he crosses: dawn warmth at the
 * university, bright golden light mid-bridge, and a rich sunset near the
 * office, with windows and bridge lamps lighting up as he approaches (and
 * all of it reversing when scrolling back). Glowing skill checkpoints —
 * Learn, Practise, Demonstrate, Connect — light up and collect in sequence,
 * leaving a soft trail of light behind him. Around that: layered skyline
 * and hills, drifting clouds, birds, pollen/fireflies, a shimmering river
 * with a little boat, swaying trees and foreground foliage, all procedural
 * Three.js geometry built in code; no external model files are downloaded.
 * Copy is real HTML text overlaid on the canvas (canvas is aria-hidden).
 * Reduced-motion users get the static sunset scene with all stage text;
 * no-WebGL users get the original bridge photograph with the same text.
 */

const STAGES = [
  {
    kicker: '01 — Education',
    title: 'Where you begin.',
    body: 'Learning gives you foundations. CareerStarts helps you turn them into direction.',
  },
  {
    kicker: '02 — Capability',
    title: 'What you can do.',
    body: 'Practise role-relevant tasks and build evidence of capability, not just claims.',
  },
  {
    kicker: '03 — Opportunity',
    title: 'Where you go.',
    body: 'Connect what you can demonstrate with jobs, internships and the people hiring.',
  },
] as const;

/** Skill checkpoints collected along the bridge, in journey order. */
const CHECKPOINTS = [
  { label: 'Learn', x: -3.15, threshold: 0.16 },
  { label: 'Practise', x: -1.05, threshold: 0.38 },
  { label: 'Demonstrate', x: 1.05, threshold: 0.6 },
  { label: 'Connect', x: 3.15, threshold: 0.82 },
] as const;

const PATH_START = -4.65;
const PATH_END = 5.9;

function deckY(x: number) {
  const t = Math.min(1, Math.abs(x) / 6.4);
  return 0.18 + 0.78 * (1 - t * t);
}

function mat(color: number, roughness = 0.85, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(
  w: number,
  h: number,
  d: number,
  color: number,
  x = 0,
  y = 0,
  z = 0,
  roughness = 0.85,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, roughness));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(
  rTop: number,
  rBottom: number,
  h: number,
  color: number,
  x = 0,
  y = 0,
  z = 0,
  segments = 20,
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBottom, h, segments),
    mat(color),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function sphere(r: number, color: number, x = 0, y = 0, z = 0, roughness = 0.9) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat(color, roughness));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

/** Soft radial glow sprite texture (sun halo, lamps, checkpoints, particles). */
function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeGlow(
  texture: THREE.Texture,
  color: number,
  scale: number,
  opacity: number,
) {
  const material = new THREE.SpriteMaterial({
    map: texture,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.setScalar(scale);
  return sprite;
}

/** Small pill label sprite (checkpoint names), drawn not downloaded. */
function labelSprite(text: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const r = 44;
  ctx.beginPath();
  ctx.roundRect(6, 10, 308, 76, r);
  ctx.fillStyle = 'rgba(255,253,247,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(11,141,67,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#0d3527';
  ctx.font = '700 40px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 160, 50);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.72, 0.516, 1);
  return sprite;
}

/** Evidence card texture: verified check + lines, drawn not downloaded. */
function evidenceCardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;
  ctx.beginPath();
  ctx.roundRect(6, 6, 180, 228, 22);
  ctx.fillStyle = 'rgba(255,253,247,0.97)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,42,32,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 74, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#0b8d43';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(76, 76);
  ctx.lineTo(91, 92);
  ctx.lineTo(118, 58);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = 'rgba(16,42,32,0.72)';
  ctx.beginPath();
  ctx.roundRect(38, 140, 116, 13, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(16,42,32,0.4)';
  ctx.beginPath();
  ctx.roundRect(38, 168, 88, 11, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(38, 192, 102, 11, 5);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Lit-window facade texture for the corporate towers (drawn, not downloaded). */
function facadeTexture(base: string, lit: string, dark: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 22; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const on = (row * 7 + col * 13) % 5 !== 0;
      ctx.fillStyle = on ? lit : dark;
      ctx.globalAlpha = on ? 0.55 + ((row + col) % 3) * 0.18 : 0.9;
      ctx.fillRect(14 + col * 30, 16 + row * 22, 18, 12);
    }
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildUniversity() {
  const g = new THREE.Group();
  const cream = 0xf3ead6;
  const stone = 0xe4d7ba;
  const roof = 0x14532d;
  // Main block + wings
  g.add(box(3.7, 2.7, 1.7, cream, 0, 1.35, 0));
  g.add(box(1.1, 1.9, 1.5, stone, -2.25, 0.95, 0));
  g.add(box(1.1, 1.9, 1.5, stone, 2.25, 0.95, 0));
  // Pitched roofs (4-sided cones squashed)
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.05, 4), mat(roof));
  mainRoof.position.set(0, 3.22, 0);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1, 1, 0.52);
  mainRoof.castShadow = true;
  g.add(mainRoof);
  [-2.25, 2.25].forEach((x) => {
    const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), mat(roof));
    wingRoof.position.set(x, 2.22, 0);
    wingRoof.rotation.y = Math.PI / 4;
    wingRoof.scale.set(1, 1, 0.8);
    wingRoof.castShadow = true;
    g.add(wingRoof);
  });
  // Clock tower + spire + flag
  g.add(box(0.85, 3.9, 0.85, cream, 0, 1.95, 0.25));
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.25, 4), mat(0x0b8d43));
  spire.position.set(0, 4.5, 0.25);
  spire.rotation.y = Math.PI / 4;
  spire.castShadow = true;
  g.add(spire);
  const clock = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 32),
    new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.5 }),
  );
  clock.position.set(0, 3.35, 0.69);
  g.add(clock);
  const handMat = mat(0x102a20);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.17, 0.02), handMat);
  hourHand.position.set(0.03, 3.39, 0.71);
  hourHand.rotation.z = -0.7;
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.23, 0.02), handMat);
  minuteHand.position.set(-0.02, 3.43, 0.71);
  minuteHand.rotation.z = 0.45;
  g.add(hourHand, minuteHand);
  g.add(cylinder(0.02, 0.02, 0.85, 0x8a7a5c, 0, 5.45, 0.25, 8));
  const flag = box(0.52, 0.3, 0.03, 0x18b95a, 0.28, 5.68, 0.25);
  flag.name = 'flag';
  g.add(flag);
  // Portico: columns, pediment, steps, door
  for (let i = 0; i < 5; i += 1) {
    g.add(cylinder(0.09, 0.11, 1.75, 0xfffdf7, -1.05 + i * 0.525, 1.05, 1.08, 14));
  }
  g.add(box(2.9, 0.24, 0.75, stone, 0, 2.05, 1.02));
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(1.85, 0.62, 4), mat(roof));
  pediment.position.set(0, 2.48, 1.0);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1, 1, 0.3);
  pediment.castShadow = true;
  g.add(pediment);
  g.add(box(0.72, 1.85, 0.08, 0x14532d, 0, 0.98, 0.88));
  for (let i = 0; i < 3; i += 1) {
    g.add(box(2.5 - i * 0.35, 0.14, 0.42, stone, 0, 0.08 + i * 0.14, 1.38 - i * 0.2));
  }
  // Campus banners flanking the door (they sway gently)
  [-1.62, 1.62].forEach((x, i) => {
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 1.25, 1, 6),
      new THREE.MeshStandardMaterial({
        color: i === 0 ? 0x0b8d43 : 0xe0a52e,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
    );
    banner.position.set(x, 1.45, 0.92);
    banner.name = 'banner';
    g.add(banner);
    g.add(cylinder(0.02, 0.02, 0.55, 0x8a7a5c, x, 2.12, 0.92, 8));
  });
  // Windows — one shared material so they can warm up together at dusk
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x2c5f4a,
    emissive: 0xffb84d,
    emissiveIntensity: 0.06,
    roughness: 0.35,
  });
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = -1.42 + col * 0.95;
      if (Math.abs(x) < 0.55 && row === 0) continue;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), windowMat);
      win.position.set(x, 1.15 + row * 1.05, 0.87);
      win.name = 'uni-window';
      g.add(win);
    }
  }
  return g;
}

function buildOffice() {
  const g = new THREE.Group();
  const facadeA = facadeTexture('#123c2e', '#bfe8c8', '#0a2a20');
  const facadeB = facadeTexture('#17573f', '#ffe9b0', '#0d3527');
  const glass = new THREE.MeshStandardMaterial({
    map: facadeA,
    emissive: 0xffd98a,
    emissiveMap: facadeA,
    emissiveIntensity: 0.12,
    roughness: 0.35,
    metalness: 0.25,
  });
  const glass2 = new THREE.MeshStandardMaterial({
    map: facadeB,
    emissive: 0xffc46b,
    emissiveMap: facadeB,
    emissiveIntensity: 0.12,
    roughness: 0.35,
    metalness: 0.25,
  });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6.6, 2.0), glass);
  tower.position.set(0.55, 3.3, -0.25);
  tower.castShadow = true;
  tower.receiveShadow = true;
  tower.name = 'office-tower';
  const annex = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.1, 1.7), glass2);
  annex.position.set(-1.65, 2.05, 0.15);
  annex.castShadow = true;
  annex.receiveShadow = true;
  annex.name = 'office-tower';
  g.add(tower, annex);
  g.add(box(2.7, 0.22, 2.2, 0x0b8d43, 0.55, 6.72, -0.25));
  g.add(box(1.9, 0.18, 1.9, 0x18b95a, -1.65, 4.2, 0.15));
  // Tiny silhouetted people in lit windows, revealed as dusk falls
  const silhouetteMat = new THREE.MeshBasicMaterial({
    color: 0x1a2b22,
    transparent: true,
    opacity: 0,
  });
  const silhouetteSpots: Array<[number, number, number]> = [
    [-0.15, 4.9, 0.76], [0.75, 5.6, 0.76], [1.25, 4.1, 0.76],
    [0.2, 3.2, 0.76], [-1.95, 3.1, 1.01], [-1.3, 2.2, 1.01],
  ];
  silhouetteSpots.forEach(([x, y, z]) => {
    const person = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 4, 10), silhouetteMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), silhouetteMat);
    head.position.y = 0.24;
    person.add(body, head);
    person.position.set(x, y, z);
    person.name = 'window-person';
    g.add(person);
  });
  // Entrance canopy + glowing door the character walks towards
  g.add(box(1.7, 0.12, 0.85, 0xf3ead6, -0.85, 2.12, 1.15));
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 2.0, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xffd98a,
      emissive: 0xffb84d,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    }),
  );
  door.position.set(-0.85, 1.0, 1.02);
  door.name = 'office-door';
  g.add(door);
  // Rooftop beacon
  const beacon = sphere(0.11, 0xffb84d, 0.55, 7.0, -0.25, 0.4);
  beacon.name = 'beacon';
  g.add(beacon);
  return g;
}

function buildBridge(glow: THREE.Texture) {
  const g = new THREE.Group();
  const deckColor = 0xe9dfc9;
  const railColor = 0x14532d;
  const segments = 28;
  for (let i = 0; i < segments; i += 1) {
    const x0 = -6.4 + (12.8 * i) / segments;
    const x1 = -6.4 + (12.8 * (i + 1)) / segments;
    const xm = (x0 + x1) / 2;
    const ym = deckY(xm);
    const angle = Math.atan2(deckY(x1) - deckY(x0), x1 - x0);
    const len = Math.hypot(x1 - x0, deckY(x1) - deckY(x0)) + 0.03;
    const deck = box(len, 0.16, 1.55, deckColor, xm, ym - 0.08, 0);
    deck.rotation.z = angle;
    g.add(deck);
    // Warm centre runner so the path itself reads as a journey
    const runner = box(len, 0.02, 0.62, 0xd9c9a3, xm, ym + 0.012, 0);
    runner.rotation.z = angle;
    runner.castShadow = false;
    g.add(runner);
    [-0.72, 0.72].forEach((z) => {
      const rail = box(len, 0.07, 0.07, railColor, xm, ym + 0.98, z);
      rail.rotation.z = angle;
      g.add(rail);
      const midRail = box(len, 0.045, 0.045, 0x0b8d43, xm, ym + 0.54, z);
      midRail.rotation.z = angle;
      g.add(midRail);
    });
    if (i % 2 === 0) {
      [-0.72, 0.72].forEach((z) => {
        g.add(cylinder(0.035, 0.035, 0.98, railColor, x0, deckY(x0) + 0.49, z, 8));
      });
    }
  }
  // Arch under the deck + piers into the river
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.6, -1.15, 0),
    new THREE.Vector3(-2.8, 0.28, 0),
    new THREE.Vector3(0, 0.55, 0),
    new THREE.Vector3(2.8, 0.28, 0),
    new THREE.Vector3(5.6, -1.15, 0),
  ]);
  const arch = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 40, 0.14, 10),
    mat(0x0b8d43, 0.6),
  );
  arch.castShadow = true;
  g.add(arch);
  [-4.4, 4.4].forEach((x) => {
    g.add(box(0.55, 1.9, 1.25, 0xd8cbae, x, -0.75, 0));
  });
  // Lamp posts with warm globes + halos (they glow as he passes)
  [-4.8, -2.4, 0, 2.4, 4.8].forEach((x) => {
    g.add(cylinder(0.035, 0.05, 1.8, railColor, x, deckY(x) + 0.9, -0.68, 8));
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 18, 14),
      new THREE.MeshStandardMaterial({
        color: 0xffe2a8,
        emissive: 0xffbe5c,
        emissiveIntensity: 0.55,
        roughness: 0.4,
      }),
    );
    globe.position.set(x, deckY(x) + 1.92, -0.68);
    globe.name = 'lamp-globe';
    globe.userData.x = x;
    g.add(globe);
    const halo = makeGlow(glow, 0xffc46b, 1.15, 0.16);
    halo.position.copy(globe.position);
    halo.name = 'lamp-halo';
    halo.userData.x = x;
    g.add(halo);
  });
  return g;
}

function buildTree(scale = 1) {
  const g = new THREE.Group();
  g.add(cylinder(0.07, 0.11, 0.75, 0x7a5a3a, 0, 0.37, 0, 10));
  g.add(sphere(0.52, 0x1d7a45, 0, 1.12, 0));
  g.add(sphere(0.38, 0x18b95a, 0.34, 0.88, 0.12));
  g.add(sphere(0.34, 0x14532d, -0.32, 0.92, -0.1));
  g.scale.setScalar(scale);
  return g;
}

/** Distant city skyline silhouette (one shared material, recoloured by time of day). */
function buildSkyline(material: THREE.Material) {
  const g = new THREE.Group();
  const heights = [2.2, 3.4, 2.6, 4.4, 3.1, 5.2, 3.8, 2.7, 4.6, 3.3, 5.6, 4.0, 2.9, 4.8, 3.5, 2.4, 4.1, 3.0];
  heights.forEach((h, i) => {
    const w = 0.9 + ((i * 37) % 10) / 14;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.8), material);
    tower.position.set(-15.5 + i * 1.82, h / 2 - 0.9, 0);
    g.add(tower);
    if (i % 4 === 1) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.32, 0.9, 4), material);
      spire.position.set(tower.position.x, h - 0.45, 0);
      spire.rotation.y = Math.PI / 4;
      g.add(spire);
    }
  });
  return g;
}

/** Little sail boat for the river. */
function buildBoat() {
  const g = new THREE.Group();
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.62, 0.16);
  hullShape.lineTo(0.62, 0.16);
  hullShape.lineTo(0.42, -0.18);
  hullShape.lineTo(-0.42, -0.18);
  hullShape.closePath();
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 0.34, bevelEnabled: false }),
    mat(0x14532d, 0.7),
  );
  hull.position.z = -0.17;
  hull.castShadow = true;
  g.add(hull);
  g.add(cylinder(0.022, 0.022, 1.05, 0x7a5a3a, 0, 0.62, 0, 8));
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0.05, 0.18);
  sailShape.lineTo(0.05, 1.08);
  sailShape.lineTo(0.52, 0.2);
  sailShape.closePath();
  const sail = new THREE.Mesh(
    new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.9, side: THREE.DoubleSide }),
  );
  g.add(sail);
  const sail2Shape = new THREE.Shape();
  sail2Shape.moveTo(-0.05, 0.2);
  sail2Shape.lineTo(-0.05, 0.95);
  sail2Shape.lineTo(-0.4, 0.22);
  sail2Shape.closePath();
  const sail2 = new THREE.Mesh(
    new THREE.ShapeGeometry(sail2Shape),
    new THREE.MeshStandardMaterial({ color: 0xffd98a, roughness: 0.9, side: THREE.DoubleSide }),
  );
  g.add(sail2);
  return g;
}

/** One bird: body + two flapping wings (dark silhouette). */
function buildBird(material: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), material);
  body.scale.set(1.5, 0.8, 0.8);
  g.add(body);
  // Wings sweep out in the screen plane so the flock reads as birds, not blobs
  const wingGeo = new THREE.BoxGeometry(0.46, 0.035, 0.1);
  wingGeo.translate(0.23, 0, 0);
  const wingL = new THREE.Group();
  const wingR = new THREE.Group();
  const wingLMesh = new THREE.Mesh(wingGeo, material);
  wingLMesh.rotation.y = 0.35;
  wingL.add(wingLMesh);
  const wingRMesh = new THREE.Mesh(wingGeo, material);
  wingRMesh.scale.x = -1;
  wingRMesh.rotation.y = -0.35;
  wingR.add(wingRMesh);
  g.add(wingL, wingR);
  return { group: g, wingL, wingR };
}

/**
 * The character: a realistic young man (student heading to work), built
 * procedurally with natural proportions (~7.5 heads tall), jointed limbs,
 * clothing and a backpack. He faces +X (backpack behind at -X). Yaw 0 walks
 * towards the office; yaw PI turns him back towards college. Limb pivots sit
 * at the hip/knee/ankle and shoulder/elbow and swing around Z, the correct
 * axis for a +X-facing walker. Local units are metres; the group is scaled
 * up slightly so he reads clearly at hero distance.
 *
 * No external model file is used, so there is no licence question about
 * redistributing him in the project. He is detailed stylised-realistic —
 * smooth-shaded anatomy, fabric textures, face and hair — rather than
 * photoreal, which suits being seen at scene distance.
 */
function buildCharacter() {
  const g = new THREE.Group();

  // --- Materials (shared across parts) -------------------------------------
  const fabric = (base: string, fleck: string, roughness = 0.88) => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = fleck;
    for (let i = 0; i < 1400; i += 1) {
      const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * 128;
      const y = (Math.sin(i * 311.7) * 0.5 + 0.5) * 128;
      ctx.globalAlpha = 0.05 + ((i * 37) % 10) / 90;
      ctx.fillRect(x, y, 2.2, 1);
    }
    ctx.globalAlpha = 0.06;
    for (let y = 0; y < 128; y += 3) ctx.fillRect(0, y, 128, 1);
    ctx.globalAlpha = 1;
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);
    texture.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: texture,
      bumpMap: texture,
      bumpScale: 0.6,
      roughness,
    });
  };

  const skinMat = mat(0xa66a44, 0.58);
  const skinShadowMat = mat(0x8f5636, 0.62);
  const hairMat = mat(0x211712, 0.72);
  const shirtMat = fabric('#1d8a58', '#126b42');
  const shirtDarkMat = mat(0x0f5f3c, 0.85);
  const denimMat = fabric('#2e435c', '#4a6484', 0.92);
  const backpackMat = fabric('#c9902e', '#a9761f', 0.9);
  const strapMat = mat(0x2e4038, 0.9);
  const shoeMat = mat(0xf7f3e8, 0.55);
  const soleMat = mat(0xe6dcc4, 0.8);
  const accentMat = mat(0x0b8d43, 0.6);
  const darkMat = mat(0x241a14, 0.45);
  const metalMat = mat(0xb9bec4, 0.35, 0.7);

  // --- Geometry helpers ------------------------------------------------------
  /** Smooth tapered form (limb/torso) from a [radius, y] profile, bottom→top. */
  const lathe = (
    profile: Array<[number, number]>,
    material: THREE.Material,
    scaleX = 1,
    scaleZ = 1,
  ) => {
    const points = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y));
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 28), material);
    mesh.scale.set(scaleX, 1, scaleZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const ellipsoid = (
    r: number,
    material: THREE.Material,
    sx: number,
    sy: number,
    sz: number,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), material);
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const capsule = (
    r: number,
    length: number,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, length, 6, 14), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    return mesh;
  };

  // --- Hips / pelvis ---------------------------------------------------------
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  g.add(hips);
  hips.add(ellipsoid(0.16, denimMat, 0.78, 0.74, 1.16, 0, 0.01, 0));
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.163, 0.168, 0.055, 28), strapMat);
  belt.scale.set(0.76, 1, 1.13);
  belt.position.y = 0.105;
  belt.castShadow = true;
  hips.add(belt);
  const buckle = box(0.025, 0.042, 0.07, 0xb9bec4, 0.128, 0.105, 0, 0.35);
  buckle.material = metalMat;
  hips.add(buckle);

  // --- Torso (shirt) ---------------------------------------------------------
  const torso = new THREE.Group();
  torso.position.y = 0.06;
  hips.add(torso);
  torso.add(
    lathe(
      [
        [0.02, -0.02],
        [0.145, 0.0],
        [0.157, 0.08],
        [0.167, 0.2],
        [0.182, 0.34],
        [0.178, 0.44],
        [0.148, 0.5],
        [0.078, 0.535],
        [0.02, 0.545],
      ],
      shirtMat,
      0.74,
      1.08,
    ),
  );
  // Button placket + buttons down the chest
  const placket = capsule(0.013, 0.34, shirtDarkMat, 0.13, 0.27, 0);
  placket.scale.set(0.7, 1, 1.6);
  torso.add(placket);
  [0.42, 0.33, 0.24, 0.15].forEach((y) => {
    torso.add(ellipsoid(0.0095, soleMat, 0.6, 1, 1, 0.142, y, 0));
  });
  // Collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.019, 12, 28), shirtDarkMat);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(0.82, 1.05, 1);
  collar.position.y = 0.525;
  collar.castShadow = true;
  torso.add(collar);

  // --- Head ------------------------------------------------------------------
  const head = new THREE.Group();
  head.position.y = 0.5;
  torso.add(head);
  head.add(
    lathe(
      [
        [0.055, -0.03],
        [0.05, 0.03],
        [0.047, 0.09],
        [0.052, 0.13],
      ],
      skinMat,
      0.92,
      0.95,
    ),
  );
  // Skull + tapered jaw so the face is not a plain sphere
  head.add(ellipsoid(0.108, skinMat, 0.92, 1.12, 0.88, 0, 0.185, 0));
  head.add(ellipsoid(0.084, skinMat, 0.9, 0.84, 0.8, 0.014, 0.105, 0));
  head.add(ellipsoid(0.032, skinMat, 0.9, 0.7, 0.85, 0.062, 0.062, 0)); // chin
  // Nose (bridge + tip)
  const nose = capsule(0.0135, 0.034, skinShadowMat, 0.1, 0.168, 0);
  nose.rotation.z = -1.12;
  head.add(nose);
  head.add(ellipsoid(0.016, skinShadowMat, 0.85, 0.75, 1.15, 0.104, 0.138, 0));
  // Eyes, brows, mouth, ears
  [1, -1].forEach((side) => {
    head.add(ellipsoid(0.0105, darkMat, 0.55, 1, 1.3, 0.091, 0.2, side * 0.038));
    head.add(ellipsoid(0.0032, soleMat, 0.6, 1, 1, 0.097, 0.205, side * 0.04));
    const brow = capsule(0.0058, 0.03, hairMat, 0.095, 0.233, side * 0.04);
    brow.rotation.x = Math.PI / 2;
    brow.rotation.y = side * 0.12;
    head.add(brow);
    head.add(ellipsoid(0.027, skinShadowMat, 0.55, 1, 0.38, -0.004, 0.182, side * 0.097));
  });
  const mouth = capsule(0.0048, 0.028, mat(0x7c4a3a, 0.6), 0.094, 0.104, 0);
  mouth.rotation.x = Math.PI / 2;
  head.add(mouth);
  head.add(ellipsoid(0.012, mat(0x96604a, 0.6), 0.55, 0.55, 1.5, 0.09, 0.093, 0));
  // Hair: main mass swept back so the face stays clear, fringe, sides, back
  head.add(ellipsoid(0.114, hairMat, 0.98, 1.08, 0.94, -0.023, 0.228, 0));
  head.add(ellipsoid(0.09, hairMat, 0.95, 0.62, 1.02, 0.028, 0.292, 0));
  [1, -1].forEach((side) => {
    const sweep = ellipsoid(0.055, hairMat, 1.15, 0.55, 0.72, 0.045, 0.278, side * 0.052);
    sweep.rotation.z = -0.28;
    sweep.rotation.y = side * 0.35;
    head.add(sweep);
    head.add(ellipsoid(0.052, hairMat, 0.85, 1.05, 0.5, -0.018, 0.225, side * 0.088));
  });
  head.add(ellipsoid(0.085, hairMat, 0.72, 1.02, 0.95, -0.07, 0.17, 0));

  // --- Arms (shoulder → elbow → hand) ----------------------------------------
  const makeArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0, 0.455, side * 0.2);
    torso.add(shoulder);
    // Deltoid under the shirt sleeve
    shoulder.add(ellipsoid(0.071, shirtMat, 0.95, 1.05, 0.95, 0, -0.015, side * 0.012));
    // Short sleeve, then bare upper arm
    shoulder.add(
      lathe(
        [
          [0.053, -0.175],
          [0.062, -0.09],
          [0.067, -0.01],
          [0.05, 0.03],
        ],
        shirtMat,
        0.94,
        0.94,
      ),
    );
    const sleeveHem = new THREE.Mesh(
      new THREE.TorusGeometry(0.054, 0.009, 10, 24),
      shirtDarkMat,
    );
    sleeveHem.rotation.x = Math.PI / 2;
    sleeveHem.position.y = -0.172;
    shoulder.add(sleeveHem);
    shoulder.add(
      lathe(
        [
          [0.041, -0.29],
          [0.05, -0.22],
          [0.053, -0.16],
        ],
        skinMat,
        0.92,
        0.92,
      ),
    );
    const elbow = new THREE.Group();
    elbow.position.y = -0.285;
    shoulder.add(elbow);
    elbow.add(ellipsoid(0.042, skinMat, 0.95, 0.95, 0.95, 0, 0, 0));
    elbow.add(
      lathe(
        [
          [0.03, -0.265],
          [0.04, -0.2],
          [0.048, -0.1],
          [0.045, -0.03],
          [0.04, 0.01],
        ],
        skinMat,
        0.9,
        0.9,
      ),
    );
    // Watch on the left wrist
    if (side === 1) {
      const watchStrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.036, 0.0085, 10, 24),
        strapMat,
      );
      watchStrap.rotation.x = Math.PI / 2;
      watchStrap.position.y = -0.228;
      elbow.add(watchStrap);
      const watchFace = ellipsoid(0.021, darkMat, 1, 0.45, 1, 0, -0.228, 0.04);
      elbow.add(watchFace);
    }
    // Hand: palm, tapered fingers, thumb (palm faces the thigh, thumb forward)
    const hand = new THREE.Group();
    hand.position.y = -0.27;
    elbow.add(hand);
    hand.add(ellipsoid(0.045, skinMat, 0.5, 1.05, 0.8, 0, -0.042, 0));
    const fingers = capsule(0.017, 0.05, skinMat, 0.002, -0.112, 0);
    fingers.scale.set(0.55, 1, 1.55);
    fingers.rotation.z = 0.1;
    hand.add(fingers);
    const thumb = capsule(0.011, 0.038, skinMat, 0.026, -0.068, -side * 0.02);
    thumb.rotation.z = 0.55;
    thumb.rotation.x = side * 0.35;
    hand.add(thumb);
    return { shoulder, elbow };
  };
  const armL = makeArm(1);
  const armR = makeArm(-1);

  // --- Backpack with shoulder straps ------------------------------------------
  const backpack = new THREE.Group();
  backpack.position.set(-0.205, 0.27, 0);
  torso.add(backpack);
  backpack.add(ellipsoid(0.24, backpackMat, 0.5, 1.02, 0.78, 0, 0, 0));
  backpack.add(ellipsoid(0.15, backpackMat, 0.42, 0.85, 0.82, -0.1, -0.07, 0));
  const zipper = capsule(0.008, 0.3, strapMat, -0.163, 0.02, 0);
  backpack.add(zipper);
  const topHandle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 10, 24), strapMat);
  topHandle.rotation.y = Math.PI / 2;
  topHandle.position.y = 0.255;
  topHandle.castShadow = true;
  backpack.add(topHandle);
  // Bottle in the side pocket
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.17, 16), accentMat);
  bottle.position.set(-0.02, -0.1, 0.2);
  bottle.castShadow = true;
  backpack.add(bottle);
  backpack.add(ellipsoid(0.02, strapMat, 1, 0.7, 1, -0.02, 0.0, 0.2));
  // Padded straps over the shoulders onto the chest
  [1, -1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.19, 0.47, side * 0.125),
      new THREE.Vector3(-0.06, 0.55, side * 0.165),
      new THREE.Vector3(0.09, 0.485, side * 0.16),
      new THREE.Vector3(0.142, 0.3, side * 0.143),
      new THREE.Vector3(0.118, 0.1, side * 0.148),
    ]);
    const strap = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.021, 10), strapMat);
    strap.castShadow = true;
    torso.add(strap);
  });
  const chestStrap = capsule(0.009, 0.2, strapMat, 0.152, 0.31, 0);
  chestStrap.rotation.x = Math.PI / 2;
  torso.add(chestStrap);

  // --- Legs (hip → knee → ankle → shoe) ---------------------------------------
  const makeLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(0, -0.02, side * 0.098);
    hips.add(hip);
    hip.add(
      lathe(
        [
          [0.055, -0.455],
          [0.067, -0.36],
          [0.084, -0.2],
          [0.096, -0.06],
          [0.09, 0.03],
        ],
        denimMat,
        0.94,
        0.9,
      ),
    );
    const knee = new THREE.Group();
    knee.position.y = -0.45;
    hip.add(knee);
    knee.add(ellipsoid(0.056, denimMat, 0.95, 0.9, 0.92, 0.004, 0, 0));
    knee.add(
      lathe(
        [
          [0.036, -0.39],
          [0.044, -0.3],
          [0.063, -0.14],
          [0.058, -0.05],
          [0.052, 0.01],
        ],
        denimMat,
        0.92,
        0.88,
      ),
    );
    // Turn-up cuff + sock
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.045, 20), denimMat);
    cuff.position.y = -0.372;
    cuff.castShadow = true;
    knee.add(cuff);
    const ankle = new THREE.Group();
    ankle.position.y = -0.39;
    knee.add(ankle);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.035, 0.055, 16), soleMat);
    sock.position.y = 0.012;
    ankle.add(sock);
    // Sneaker: sole, upper, toe cap, heel, laces, accent stripe
    const shoe = new THREE.Group();
    ankle.add(shoe);
    shoe.add(ellipsoid(0.11, soleMat, 1.38, 0.3, 0.6, 0.052, -0.062, 0));
    shoe.add(ellipsoid(0.104, shoeMat, 1.28, 0.52, 0.56, 0.042, -0.032, 0));
    shoe.add(ellipsoid(0.07, shoeMat, 1.05, 0.5, 0.72, 0.118, -0.045, 0));
    shoe.add(ellipsoid(0.062, accentMat, 0.72, 0.85, 0.82, -0.072, -0.03, 0));
    [0.085, 0.052, 0.02].forEach((x, i) => {
      const lace = capsule(0.006, 0.055, soleMat, x, 0.012 - i * 0.004, 0);
      lace.rotation.x = Math.PI / 2;
      lace.rotation.y = 0.35;
      shoe.add(lace);
    });
    const stripe = ellipsoid(0.05, accentMat, 1.5, 0.32, 0.22, 0.03, -0.038, side * 0.058);
    shoe.add(stripe);
    return { hip, knee, ankle };
  };
  const legL = makeLeg(1);
  const legR = makeLeg(-1);

  g.scale.setScalar(1.34);
  return {
    group: g,
    hips,
    torso,
    head,
    backpack,
    backpackBaseY: backpack.position.y,
    shoulderL: armL.shoulder,
    shoulderR: armR.shoulder,
    elbowL: armL.elbow,
    elbowR: armR.elbow,
    legL: legL.hip,
    legR: legR.hip,
    kneeL: legL.knee,
    kneeR: legR.knee,
    ankleL: legL.ankle,
    ankleR: legR.ankle,
  };
}

export default function Bridge3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const chipRef = useRef<HTMLParagraphElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
  const mode = webglFailed ? 'fallback' : reducedMotion ? 'reduced' : 'webgl';

  useEffect(() => {
    const section = sectionRef.current;
    const mount = mountRef.current;
    if (!section || !mount) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: reduced });
    } catch {
      requestAnimationFrame(() => setWebglFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf3dfba, 34, 82);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);

    const glow = glowTexture();

    // --- Sky: gradient dome-plane with sun glow + dusk stars ----------------
    const skyUniforms = {
      topColor: { value: new THREE.Color(0x79b5cc) },
      horizonColor: { value: new THREE.Color(0xffdfae) },
      sunColor: { value: new THREE.Color(0xffd9a0) },
      sunUv: { value: new THREE.Vector2(0.4, 0.42) },
      dusk: { value: 0 },
    };
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 52),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        depthWrite: false,
        fog: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 sunColor;
          uniform vec2 sunUv;
          uniform float dusk;
          varying vec2 vUv;
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          void main() {
            float h = smoothstep(0.08, 0.78, vUv.y);
            vec3 colour = mix(horizonColor, topColor, pow(h, 0.82));
            vec2 sunDelta = (vUv - sunUv) * vec2(2.1, 1.0);
            float sunDist = length(sunDelta);
            colour += sunColor * exp(-sunDist * 4.6) * 0.55;
            colour += sunColor * exp(-sunDist * 13.0) * 0.85;
            // Early stars fade in with dusk, only high in the sky.
            vec2 grid = floor(vUv * vec2(220.0, 120.0));
            float star = step(0.9975, hash(grid));
            colour += vec3(1.0, 0.97, 0.9) * star * dusk * smoothstep(0.5, 0.85, vUv.y) * 0.8;
            gl_FragColor = vec4(colour, 1.0);
          }
        `,
      }),
    );
    sky.position.set(0, 10, -24);
    scene.add(sky);

    // --- Lights ---------------------------------------------------------------
    const hemi = new THREE.HemisphereLight(0xfff1d6, 0x8fae94, 1.0);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xffd9a0, 2.0);
    sunLight.position.set(-9, 11, 8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -15;
    sunLight.shadow.camera.right = 15;
    sunLight.shadow.camera.top = 13;
    sunLight.shadow.camera.bottom = -6;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);
    const fill = new THREE.DirectionalLight(0xbfe8c8, 0.45);
    fill.position.set(9, 5, 9);
    scene.add(fill);
    // Warm rim/glow that travels with the character, stronger at dusk.
    const characterLight = new THREE.PointLight(0xffc46b, 0, 7, 1.8);
    scene.add(characterLight);
    // Office entrance glow.
    const entranceLight = new THREE.PointLight(0xffb84d, 0, 10, 1.8);
    entranceLight.position.set(7.8, 1.5, 1.6);
    scene.add(entranceLight);

    // --- Parallax layers --------------------------------------------------------
    const bgLayer = new THREE.Group();
    const midLayer = new THREE.Group();
    const fgLayer = new THREE.Group();
    scene.add(bgLayer, midLayer, fgLayer);

    // Sun disc + halo (travels across the sky with scroll progress)
    const sunGroup = new THREE.Group();
    const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xffe0a8, fog: false });
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(1.18, 44), sunDiscMat);
    const sunHalo = makeGlow(glow, 0xffc46b, 6.2, 0.75);
    (sunHalo.material as THREE.SpriteMaterial).fog = false;
    sunGroup.add(sunHalo, sunDisc);
    sunGroup.position.set(-10, 4.3, -15);
    bgLayer.add(sunGroup);

    // Distant hills + skyline silhouettes
    const hillMat = new THREE.MeshBasicMaterial({ color: 0x9dbb8e });
    [[-14, -11, 6.5, 0.42], [0, -13, 8.5, 0.36], [14.5, -11, 7, 0.44], [-5, -9.5, 5, 0.34], [7, -9.5, 5.5, 0.32]].forEach(
      ([x, z, r, sy]) => {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), hillMat);
        hill.position.set(x, -r * sy - 0.7, z);
        hill.scale.y = sy;
        bgLayer.add(hill);
      },
    );
    const skylineMat = new THREE.MeshBasicMaterial({ color: 0x7fa8a0, transparent: true, opacity: 0.6 });
    const skyline = buildSkyline(skylineMat);
    skyline.position.set(0, -0.15, -13);
    skyline.scale.set(1, 0.74, 1);
    bgLayer.add(skyline);
    const skylineFarMat = new THREE.MeshBasicMaterial({ color: 0x9db8ae, transparent: true, opacity: 0.36 });
    const skylineFar = buildSkyline(skylineFarMat);
    skylineFar.position.set(-4, 0.5, -15.5);
    skylineFar.scale.set(1.25, 0.95, 1);
    bgLayer.add(skylineFar);

    // Clouds (shared tinted material, drifting)
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfff3e2,
      roughness: 1,
      transparent: true,
      opacity: 0.94,
      emissive: 0xffe9c4,
      emissiveIntensity: 0.18,
    });
    const clouds: Array<{ group: THREE.Group; speed: number; baseY: number; phase: number }> = [];
    [
      [-9, 7.4, -8, 1.15], [-3.5, 8.4, -9, 1.45], [2.5, 7.8, -8.5, 1.0],
      [8, 8.6, -9.5, 1.35], [12, 6.9, -8, 0.9], [-13, 6.4, -7.5, 0.85],
      [5.5, 6.3, -6.5, 0.7], [-6.5, 5.8, -6, 0.65],
    ].forEach(([x, y, z, s], i) => {
      const cloud = new THREE.Group();
      [[0, 0, 0, 0.66], [0.72, -0.09, 0, 0.48], [-0.68, -0.11, 0, 0.44], [0.25, 0.22, -0.1, 0.42]].forEach(
        ([cx, cy, cz, r]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 15), cloudMat);
          puff.position.set(cx, cy, cz);
          puff.scale.y = 0.6;
          cloud.add(puff);
        },
      );
      cloud.position.set(x, y, z);
      cloud.scale.setScalar(s);
      clouds.push({ group: cloud, speed: 0.1 + (i % 4) * 0.045, baseY: y, phase: i * 1.7 });
      bgLayer.add(cloud);
    });

    // Birds crossing the sky in a loose flock
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x24403a });
    const birds = Array.from({ length: 7 }, (_, i) => {
      const bird = buildBird(birdMat);
      bird.group.scale.setScalar(0.72 + (i % 3) * 0.18);
      bgLayer.add(bird.group);
      return {
        ...bird,
        offset: i * 1.35,
        flockX: (i % 3) * -0.85,
        flockY: Math.floor(i / 3) * 0.42 + (i % 2) * 0.18,
        speed: 0.55,
        baseY: 6.7 + (i % 3) * 0.3,
        z: -6.5 - (i % 3) * 0.7,
      };
    });

    // --- River with animated shimmer -------------------------------------------
    const riverUniforms = {
      deepColor: { value: new THREE.Color(0x3f8f7d) },
      shallowColor: { value: new THREE.Color(0x9fd8c2) },
      sunColor: { value: new THREE.Color(0xffd9a0) },
      sunX: { value: -10 },
      time: { value: 0 },
      dusk: { value: 0 },
    };
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(48, 26, 1, 1),
      new THREE.ShaderMaterial({
        uniforms: riverUniforms,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorld;
          void main() {
            vUv = uv;
            vec4 world = modelMatrix * vec4(position, 1.0);
            vWorld = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 deepColor;
          uniform vec3 shallowColor;
          uniform vec3 sunColor;
          uniform float sunX;
          uniform float time;
          uniform float dusk;
          varying vec2 vUv;
          varying vec3 vWorld;
          void main() {
            float flow = sin(vWorld.x * 1.7 - time * 1.6 + sin(vWorld.z * 3.1 + time * 0.8) * 1.4);
            float flow2 = sin(vWorld.x * 4.3 + vWorld.z * 6.0 - time * 2.6);
            float bands = smoothstep(0.25, 0.95, flow * 0.65 + flow2 * 0.35);
            vec3 colour = mix(deepColor, shallowColor, 0.36 + bands * 0.38);
            // Sun glitter column under the sun.
            float column = exp(-abs(vWorld.x - sunX) * 0.42);
            float sparkle = smoothstep(0.72, 1.0, sin(vWorld.x * 14.0 + time * 3.0) * sin(vWorld.z * 17.0 - time * 2.2));
            colour += sunColor * column * (0.16 + sparkle * 0.42) * (0.55 + dusk * 0.9);
            // Soft fade at the far bank.
            colour = mix(colour, shallowColor, smoothstep(0.82, 1.0, vUv.y) * 0.35);
            gl_FragColor = vec4(colour, 1.0);
          }
        `,
      }),
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -1.55, 4.6);
    midLayer.add(river);

    // Banks, lawns, paths and hedges
    const bankL = box(10.5, 1.7, 16, 0x8fbf7a, -11, -0.85, 2.4);
    const bankR = box(10.5, 1.7, 16, 0x7ab56e, 11, -0.85, 2.4);
    midLayer.add(bankL, bankR);
    const pathL = box(3.4, 0.05, 1.5, 0xe9dfc9, -6.9, 0.03, 0.35);
    const pathR = box(3.2, 0.05, 1.5, 0xe9dfc9, 6.95, 0.03, 0.35);
    pathL.castShadow = false;
    pathR.castShadow = false;
    midLayer.add(pathL, pathR);
    const hedgeMat = mat(0x1d7a45, 0.95);
    [[-9.8, 2.2], [-7.2, 2.35], [-11.8, 0.6], [9.9, 2.25], [7.3, 2.4], [11.9, 0.5], [-8.6, -2.6], [8.7, -2.6]].forEach(
      ([x, z]) => {
        const hedge = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), hedgeMat);
        hedge.position.set(x, 0.3, z);
        hedge.scale.set(1.35, 0.74, 0.85);
        hedge.castShadow = true;
        hedge.receiveShadow = true;
        midLayer.add(hedge);
      },
    );

    // Buildings + bridge
    const university = buildUniversity();
    university.position.set(-8.55, 0.02, -0.55);
    midLayer.add(university);
    const office = buildOffice();
    office.position.set(8.7, 0.02, -0.55);
    midLayer.add(office);
    const bridge = buildBridge(glow);
    midLayer.add(bridge);

    // Dynamic material refs gathered by name
    const uniWindowMats: THREE.MeshStandardMaterial[] = [];
    const banners: THREE.Mesh[] = [];
    university.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === 'uni-window') {
        const m = obj.material as THREE.MeshStandardMaterial;
        if (!uniWindowMats.includes(m)) uniWindowMats.push(m);
      }
      if (obj instanceof THREE.Mesh && obj.name === 'banner') banners.push(obj);
    });
    const officeMats: THREE.MeshStandardMaterial[] = [];
    const silhouetteMats: THREE.MeshBasicMaterial[] = [];
    let doorMat: THREE.MeshStandardMaterial | null = null;
    office.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === 'office-tower') {
        officeMats.push(obj.material as THREE.MeshStandardMaterial);
      }
      if (obj instanceof THREE.Mesh && obj.name === 'office-door') {
        doorMat = obj.material as THREE.MeshStandardMaterial;
      }
      if (obj instanceof THREE.Mesh && obj.parent?.name === 'window-person') {
        const m = obj.material as THREE.MeshBasicMaterial;
        if (!silhouetteMats.includes(m)) silhouetteMats.push(m);
      }
    });
    const doorGlow = makeGlow(glow, 0xffb84d, 3.1, 0.28);
    doorGlow.position.set(7.85, 1.15, 0.85);
    midLayer.add(doorGlow);
    const lamps: Array<{
      x: number;
      globeMat: THREE.MeshStandardMaterial;
      haloMat: THREE.SpriteMaterial;
    }> = [];
    bridge.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === 'lamp-globe') {
        lamps.push({
          x: obj.userData.x as number,
          globeMat: obj.material as THREE.MeshStandardMaterial,
          haloMat: null as unknown as THREE.SpriteMaterial,
        });
      }
    });
    bridge.traverse((obj) => {
      if (obj instanceof THREE.Sprite && obj.name === 'lamp-halo') {
        const lamp = lamps.find((l) => l.x === (obj.userData.x as number));
        if (lamp) lamp.haloMat = obj.material as THREE.SpriteMaterial;
      }
    });

    // Trees (swaying) — campus, office grounds and river banks
    const trees: THREE.Group[] = [];
    [
      [-7.05, 2.05, 0.85], [-11.6, 1.45, 1.3], [-6.5, -2.3, 0.9], [-12.4, -1.6, 1.05],
      [-10.2, -2.7, 0.8], [7.1, 2.1, 0.82], [11.7, 1.4, 1.25], [6.6, -2.4, 0.85],
      [12.5, -1.5, 1.1], [10.4, -2.8, 0.78], [-5.9, 2.6, 0.72], [5.95, 2.65, 0.7],
    ].forEach(([x, z, s]) => {
      const tree = buildTree(s);
      tree.position.set(x, 0.02, z);
      trees.push(tree);
      midLayer.add(tree);
    });

    // Boat + ripples on the river
    const boat = buildBoat();
    boat.position.set(-3, -1.36, 2.9);
    midLayer.add(boat);
    const ripples: Array<{ mesh: THREE.Mesh; phase: number }> = [];
    [[-4.4, 1.15], [4.4, 1.15], [-1.8, 3.1], [2.2, 2.5], [0.2, 3.6]].forEach(([x, z], i) => {
      const ripple = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.5, 36),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
        }),
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.set(x, -1.5, z);
      ripples.push({ mesh: ripple, phase: i * 0.23 });
      midLayer.add(ripple);
    });

    // --- Skill checkpoints -----------------------------------------------------
    const cardTexture = evidenceCardTexture();
    const checkpoints = CHECKPOINTS.map((point, i) => {
      const group = new THREE.Group();
      group.position.set(point.x, deckY(point.x) + 1.95, -0.98);
      const halo = makeGlow(glow, 0xffc46b, 1.9, 0);
      group.add(halo);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x8aa896,
        emissive: 0x18b95a,
        emissiveIntensity: 0.12,
        roughness: 0.4,
        transparent: true,
        opacity: 0.5,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.048, 14, 40), ringMat);
      ring.castShadow = true;
      group.add(ring);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xa8bfae,
        emissive: 0xffb84d,
        emissiveIntensity: 0.15,
        roughness: 0.35,
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 18), coreMat);
      group.add(core);
      // Check mark across the orb
      const check = new THREE.Group();
      const checkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
      const tickA = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.13, 4, 10), checkMat);
      tickA.position.set(-0.075, -0.045, 0.17);
      tickA.rotation.z = 0.75;
      const tickB = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.24, 4, 10), checkMat);
      tickB.position.set(0.055, 0.015, 0.17);
      tickB.rotation.z = -0.62;
      check.add(tickA, tickB);
      group.add(check);
      const label = labelSprite(point.label);
      label.position.y = 0.74;
      group.add(label);
      // Evidence card that pops/floats beside the orb when collected
      const cardMat = new THREE.MeshBasicMaterial({
        map: cardTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.625), cardMat);
      card.position.set(0.52, -0.28, 0.22);
      card.rotation.z = -0.09;
      group.add(card);
      // Slim stem down to the rail so the orb feels placed, not random
      const stem = cylinder(0.022, 0.022, 0.85, 0x14532d, 0, -0.72, 0.26, 8);
      group.add(stem);
      midLayer.add(group);
      return {
        ...point,
        index: i,
        group,
        baseY: group.position.y,
        coreMat,
        ringMat,
        haloMat: halo.material as THREE.SpriteMaterial,
        labelMat: label.material as THREE.SpriteMaterial,
        card,
        cardMat,
        checkMat,
      };
    });

    // Light trail of footsteps along the deck (instanced discs)
    const trailCount = 42;
    const trail = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.14, 20),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      trailCount,
    );
    const trailDummy = new THREE.Object3D();
    const trailXs: number[] = [];
    for (let i = 0; i < trailCount; i += 1) {
      const x = THREE.MathUtils.lerp(-5.35, 5.75, i / (trailCount - 1));
      trailXs.push(x);
      trailDummy.position.set(x, deckY(x) + 0.04, 0);
      trailDummy.rotation.set(-Math.PI / 2, 0, 0);
      trailDummy.scale.set(1.65, 0.72, 1);
      trailDummy.updateMatrix();
      trail.setMatrixAt(i, trailDummy.matrix);
      trail.setColorAt(i, new THREE.Color(0x000000));
    }
    trail.instanceMatrix.needsUpdate = true;
    midLayer.add(trail);

    // Pollen / firefly particles drifting through the scene
    const particleCount = 240;
    const particleBase = new Float32Array(particleCount * 3);
    const particlePhase = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      particleBase[i * 3] = -11.5 + ((i * 7919) % 1000) / 1000 * 23;
      particleBase[i * 3 + 1] = 0.2 + ((i * 104729) % 1000) / 1000 * 5.6;
      particleBase[i * 3 + 2] = -3.2 + ((i * 1299709) % 1000) / 1000 * 6.4;
      particlePhase[i] = (i % 17) * 0.37;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particleBase.slice(), 3));
    const particleMat = new THREE.PointsMaterial({
      map: glow,
      color: 0xffd98a,
      size: 0.13,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    midLayer.add(particles);

    // Foreground foliage framing the bottom corners
    const leafMats = [mat(0x14532d, 0.95), mat(0x1d7a45, 0.95), mat(0x2e7d4f, 0.95)];
    const leafGeo = new THREE.SphereGeometry(1, 18, 14);
    [
      [-9.2, -2.15, 4.3, 1.7], [-7.6, -2.42, 4.6, 1.35], [-5.4, -2.68, 4.8, 1.0],
      [9.2, -2.15, 4.3, 1.7], [7.6, -2.42, 4.6, 1.35], [5.4, -2.68, 4.8, 1.0],
    ].forEach(([x, y, z, r], i) => {
      const cluster = new THREE.Group();
      for (let j = 0; j < 4; j += 1) {
        const leaf = new THREE.Mesh(leafGeo, leafMats[(i + j) % 3]);
        leaf.position.set((j - 1.5) * r * 0.52, Math.sin(j * 2.1) * r * 0.22, (j % 2) * 0.3);
        leaf.scale.set(r * (0.75 + (j % 3) * 0.16), r * 0.62, r * 0.7);
        cluster.add(leaf);
      }
      cluster.position.set(x, y, z);
      fgLayer.add(cluster);
    });
    // Grass tufts + flowers along the bottom edge
    const grassGeo = new THREE.ConeGeometry(0.09, 0.72, 7);
    const grass = new THREE.InstancedMesh(grassGeo, leafMats[1], 90);
    const flowerGeo = new THREE.SphereGeometry(0.075, 12, 10);
    const flowerMats = [mat(0xe0a52e, 0.7), mat(0xf2a7bb, 0.7), mat(0xfff6e0, 0.7)];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 90; i += 1) {
      const x = -10.5 + ((i * 613) % 1000) / 1000 * 21;
      const z = 3.5 + ((i * 389) % 1000) / 1000 * 1.4;
      dummy.position.set(x, -1.92 + ((i * 271) % 100) / 100 * 0.3, z);
      dummy.rotation.set(((i % 5) - 2) * 0.09, 0, ((i % 7) - 3) * 0.08);
      dummy.scale.setScalar(0.8 + ((i * 37) % 10) / 14);
      dummy.updateMatrix();
      grass.setMatrixAt(i, dummy.matrix);
      if (i % 4 === 0) {
        const flower = new THREE.Mesh(flowerGeo, flowerMats[i % 3]);
        flower.position.set(x + 0.08, dummy.position.y + 0.42, z + 0.05);
        fgLayer.add(flower);
      }
    }
    grass.instanceMatrix.needsUpdate = true;
    fgLayer.add(grass);

    const character = buildCharacter();
    scene.add(character.group);

    // --- Time-of-day palettes (dawn → golden → sunset) --------------------------
    const C = (hex: number) => new THREE.Color(hex);
    const palette = [
      {
        p: 0, top: C(0x79b5cc), horizon: C(0xffdfae), fog: C(0xf3dfba),
        hemiSky: C(0xfff1d6), hemiGround: C(0x8fae94), hemiI: 1.0,
        sun: C(0xffd9a0), sunI: 2.0, cloud: C(0xfff3e2),
        skyline: C(0x7fa8a0), skylineFar: C(0x9db8ae), hill: C(0x9dbb8e),
        riverDeep: C(0x4da38c), riverShallow: C(0xaadcc4),
      },
      {
        p: 0.5, top: C(0x5fb2d9), horizon: C(0xfff0c0), fog: C(0xf6ecc8),
        hemiSky: C(0xfff6e0), hemiGround: C(0x9db8a4), hemiI: 1.14,
        sun: C(0xffe9bb), sunI: 2.4, cloud: C(0xffffff),
        skyline: C(0x6f9a94), skylineFar: C(0x93b3a6), hill: C(0x8fb573),
        riverDeep: C(0x3d9a80), riverShallow: C(0xb2e2ca),
      },
      {
        p: 1, top: C(0x33456e), horizon: C(0xff9a5c), fog: C(0xc97e63),
        hemiSky: C(0xffc9a3), hemiGround: C(0x4a5a52), hemiI: 0.72,
        sun: C(0xff9a4d), sunI: 1.8, cloud: C(0xffc4a3),
        skyline: C(0x2e3d55), skylineFar: C(0x4a5570), hill: C(0x46604e),
        riverDeep: C(0x2a6466), riverShallow: C(0xd98a5f),
      },
    ];
    const tmpColor = new THREE.Color();
    const smooth = (a: number, b: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };

    const applyEnvironment = (progress: number, charX: number, t: number) => {
      const seg = progress < 0.5 ? 0 : 1;
      const a = palette[seg];
      const b = palette[seg + 1];
      const mix = THREE.MathUtils.clamp((progress - a.p) / (b.p - a.p), 0, 1);
      const dusk = smooth(0.52, 1, progress);

      skyUniforms.topColor.value.lerpColors(a.top, b.top, mix);
      skyUniforms.horizonColor.value.lerpColors(a.horizon, b.horizon, mix);
      skyUniforms.sunColor.value.lerpColors(a.sun, b.sun, mix);
      skyUniforms.dusk.value = dusk;
      scene.fog!.color.lerpColors(a.fog, b.fog, mix);
      hemi.color.lerpColors(a.hemiSky, b.hemiSky, mix);
      hemi.groundColor.lerpColors(a.hemiGround, b.hemiGround, mix);
      hemi.intensity = THREE.MathUtils.lerp(a.hemiI, b.hemiI, mix);
      sunLight.color.lerpColors(a.sun, b.sun, mix);
      sunLight.intensity = THREE.MathUtils.lerp(a.sunI, b.sunI, mix);
      fill.intensity = 0.45 - dusk * 0.22;
      cloudMat.color.lerpColors(a.cloud, b.cloud, mix);
      cloudMat.emissive.lerpColors(a.sun, b.sun, mix);
      cloudMat.emissiveIntensity = 0.14 + dusk * 0.22;
      skylineMat.color.lerpColors(a.skyline, b.skyline, mix);
      skylineFarMat.color.lerpColors(a.skylineFar, b.skylineFar, mix);
      hillMat.color.lerpColors(a.hill, b.hill, mix);
      riverUniforms.deepColor.value.lerpColors(a.riverDeep, b.riverDeep, mix);
      riverUniforms.shallowColor.value.lerpColors(a.riverShallow, b.riverShallow, mix);
      riverUniforms.sunColor.value.lerpColors(a.sun, b.sun, mix);
      riverUniforms.dusk.value = dusk;

      // Sun travels an arc: low dawn left → high gold centre → low sunset right
      const sunX = THREE.MathUtils.lerp(-8.2, 9.2, progress);
      const sunY = 4.9 + Math.sin(Math.PI * Math.min(progress * 1.06, 1)) * 3.1 - progress * progress * 1.2;
      sunGroup.position.set(sunX, sunY, -15);
      sunDiscMat.color.lerpColors(a.sun, b.sun, mix).lerp(tmpColor.set(0xffffff), 0.35 - dusk * 0.3);
      const haloMat = sunHalo.material as THREE.SpriteMaterial;
      haloMat.color.lerpColors(a.sun, b.sun, mix);
      haloMat.opacity = 0.62 + dusk * 0.3;
      sunHalo.scale.setScalar(6.0 + dusk * 2.2 + Math.sin(t * 0.8) * 0.18);
      skyUniforms.sunUv.value.set((sunX + 55) / 110, (sunY + 16) / 52);
      riverUniforms.sunX.value = sunX * 0.92;
      sunLight.position.set(sunX * 0.85, 5.5 + Math.sin(Math.PI * progress) * 6.5, 8.5);

      // Windows, entrance and silhouettes wake up as dusk falls
      officeMats.forEach((m) => {
        m.emissiveIntensity = 0.12 + dusk * 1.25;
      });
      uniWindowMats.forEach((m) => {
        m.emissiveIntensity = 0.06 + dusk * 0.95;
      });
      if (doorMat) doorMat.emissiveIntensity = 0.7 + dusk * 1.5;
      (doorGlow.material as THREE.SpriteMaterial).opacity = 0.22 + dusk * 0.55;
      doorGlow.scale.setScalar(3.0 + dusk * 1.3);
      entranceLight.intensity = dusk * 16;
      silhouetteMats.forEach((m) => {
        m.opacity = dusk * 0.88;
      });
      characterLight.intensity = 1.2 + dusk * 7;

      // Bridge lamps glow sequentially as he passes them
      lamps.forEach((lamp) => {
        const passed = smooth(lamp.x - 1.4, lamp.x + 0.3, charX);
        const glowAmount = 0.3 + dusk * 0.7;
        lamp.globeMat.emissiveIntensity = (0.45 + passed * 1.15) * glowAmount + dusk * 0.35;
        if (lamp.haloMat) lamp.haloMat.opacity = (0.08 + passed * 0.42) * glowAmount;
      });

      // Skill checkpoints collect / un-collect with progress
      checkpoints.forEach((point) => {
        const amount = smooth(point.threshold - 0.055, point.threshold + 0.055, progress);
        const pop = 1 + Math.sin(amount * Math.PI) * 0.16;
        point.group.scale.setScalar((0.86 + amount * 0.24) * pop);
        point.group.position.y =
          point.baseY + Math.sin(t * 1.5 + point.index * 1.9) * 0.045 + amount * 0.1;
        point.coreMat.color.lerpColors(tmpColor.set(0xa8bfae), new THREE.Color(0xffd98a), amount);
        point.coreMat.emissiveIntensity = 0.15 + amount * 1.7;
        point.ringMat.color.lerpColors(tmpColor.set(0x8aa896), new THREE.Color(0x18b95a), amount);
        point.ringMat.emissiveIntensity = 0.12 + amount * 0.85;
        point.ringMat.opacity = 0.5 + amount * 0.5;
        point.haloMat.opacity = amount * (0.55 + dusk * 0.3);
        point.labelMat.opacity = 0.74 + amount * 0.26;
        point.checkMat.opacity = amount;
        point.cardMat.opacity = amount;
        point.card.position.y = -0.28 + amount * 0.3 + Math.sin(t * 1.8 + point.index * 2.3) * 0.035 * amount;
        point.card.rotation.z = -0.09 + Math.sin(t * 1.3 + point.index) * 0.04 * amount;
      });

      // Footstep light trail along the part of the journey already walked
      for (let i = 0; i < trailCount; i += 1) {
        const x = trailXs[i];
        const walked = smooth(x - 0.25, x + 0.45, charX);
        const near = Math.exp(-Math.abs(x - charX) * 0.85);
        const brightness = walked * (0.32 + near * 0.85) * (0.65 + dusk * 0.6);
        trail.setColorAt(
          i,
          tmpColor.setRGB(brightness, brightness * 0.72, brightness * 0.3),
        );
      }
      if (trail.instanceColor) trail.instanceColor.needsUpdate = true;

      particleMat.opacity = 0.3 + dusk * 0.55;
      particleMat.color.lerpColors(tmpColor.set(0xfff0c0), new THREE.Color(0xffb84d), dusk);
      section.style.setProperty('--dusk', dusk.toFixed(3));
      return dusk;
    };

    // --- Camera / resize ---------------------------------------------------------
    let baseDistance = 16;
    let portrait = false;
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      portrait = camera.aspect < 1;
      camera.fov = portrait ? 46 : 42;
      // The scene fills the whole hero (sky behind the headline too). On
      // portrait phones, crop the outer building edges rather than shrink
      // the character to a speck; the camera pan reveals each end in turn.
      const fitWidth = portrait ? 9.8 : 18.8;
      const fitHeight = portrait ? 11.8 : 11.4;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const distForWidth = fitWidth / 2 / Math.tan(hFov / 2);
      const distForHeight = fitHeight / 2 / Math.tan(vFov / 2);
      baseDistance = Math.max(distForWidth, distForHeight) + 0.9;
      camera.position.set(0, 3.65, baseDistance);
      camera.lookAt(0, 1.95, 0);
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // Subtle mouse parallax (never for reduced-motion users)
    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (event: PointerEvent) => {
      mouseTargetX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseTargetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reduced) window.addEventListener('pointermove', onPointerMove, { passive: true });

    const targetProgress = () => {
      if (reduced) return 0.84; // static rich sunset scene
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return THREE.MathUtils.clamp(-rect.top / scrollable, 0, 1);
    };

    let current = targetProgress();
    let previous = current;
    let walkPhase = 0;
    let amplitude = 0;
    let yaw = 0;
    let raf = 0;
    let visible = true;
    let lastTime = performance.now();

    const applyStageDom = (progress: number) => {
      const centres = [0.07, 0.5, 0.93];
      stageRefs.current.forEach((el, i) => {
        if (!el) return;
        if (reduced) {
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.pointerEvents = 'auto';
          return;
        }
        const distance = Math.abs(progress - centres[i]);
        const opacity = THREE.MathUtils.clamp(1 - Math.max(0, distance - 0.13) / 0.14, 0, 1);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${(1 - opacity) * 18}px)`;
        el.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
      });
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      if (markerRef.current) {
        markerRef.current.style.left = `${progress * 100}%`;
      }
      if (hintRef.current && !reduced) {
        hintRef.current.style.opacity = progress > 0.04 ? '0' : '1';
      }
      if (chipRef.current) {
        const label =
          progress < 0.34
            ? 'Dawn — foundations at university'
            : progress < 0.72
              ? 'Golden hour — capability on the bridge'
              : 'Sunset — opportunity at the office';
        if (chipRef.current.dataset.label !== label) {
          chipRef.current.dataset.label = label;
          const text = chipRef.current.querySelector('span:last-child');
          if (text) text.textContent = label;
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = reduced ? 14 : now / 1000;
      const target = targetProgress();
      // Frame-rate independent smoothing so the walk feels physical.
      const blend = 1 - Math.exp(-dt * 5.2);
      current += (target - current) * blend;
      if (Math.abs(target - current) < 0.0004) current = target;

      const delta = current - previous;
      previous = current;
      const x = THREE.MathUtils.lerp(PATH_START, PATH_END, current);
      const travelled = Math.abs(delta) * (PATH_END - PATH_START);

      // Facing follows scroll direction; smooth turn when direction flips.
      if (delta > 0.00003) yaw = THREE.MathUtils.lerp(yaw, 0, 1 - Math.exp(-dt * 7));
      else if (delta < -0.00003) yaw = THREE.MathUtils.lerp(yaw, Math.PI, 1 - Math.exp(-dt * 7));

      // Walk only while progress changes; ease to idle when scrolling stops.
      const targetAmplitude = THREE.MathUtils.clamp(Math.abs(delta) * 560, 0, 1);
      amplitude += (targetAmplitude - amplitude) * (1 - Math.exp(-dt * 5.5));
      walkPhase += travelled * 3.55;

      // Realistic gait: opposite arm/leg swing, knee bend peaking as the leg
      // swings through, elbow bend, ankle pitch, hip sway, shoulder
      // counter-rotation and a double-frequency bob. Everything is scaled by
      // amplitude, so he settles into a natural standing pose at rest.
      const phase = walkPhase;
      const sin = Math.sin(phase);
      const legSwing = 0.62 * amplitude;
      character.legL.rotation.z = sin * legSwing;
      character.legR.rotation.z = -sin * legSwing;
      const kneeBend = (p: number) =>
        -(0.07 + 0.85 * Math.pow(Math.max(0, Math.cos(p)), 1.6)) * amplitude;
      character.kneeL.rotation.z = kneeBend(phase);
      character.kneeR.rotation.z = kneeBend(phase + Math.PI);
      character.ankleL.rotation.z =
        -(character.legL.rotation.z + character.kneeL.rotation.z) * 0.5 +
        Math.sin(phase - 0.9) * 0.26 * amplitude;
      character.ankleR.rotation.z =
        -(character.legR.rotation.z + character.kneeR.rotation.z) * 0.5 +
        Math.sin(phase + Math.PI - 0.9) * 0.26 * amplitude;
      character.shoulderL.rotation.z = -0.04 - sin * 0.44 * amplitude;
      character.shoulderR.rotation.z = -0.04 + sin * 0.44 * amplitude;
      character.shoulderL.rotation.x = 0.07 + 0.03 * amplitude;
      character.shoulderR.rotation.x = -0.07 - 0.03 * amplitude;
      character.elbowL.rotation.z =
        0.36 + (0.1 + 0.3 * Math.max(0, -sin)) * amplitude;
      character.elbowR.rotation.z =
        0.36 + (0.1 + 0.3 * Math.max(0, sin)) * amplitude;
      character.hips.rotation.y = -sin * 0.07 * amplitude;
      character.hips.rotation.x = sin * 0.05 * amplitude;
      character.hips.position.z = Math.cos(phase) * 0.018 * amplitude;
      character.torso.rotation.y = sin * 0.1 * amplitude;
      character.torso.rotation.z = -0.045 * amplitude;
      character.head.rotation.y = -sin * 0.05 * amplitude;
      character.head.rotation.z = 0.035 * amplitude;
      character.backpack.position.y =
        character.backpackBaseY + Math.sin(phase * 2 - 0.7) * 0.012 * amplitude;
      character.backpack.rotation.z = Math.sin(phase * 2 - 0.7) * 0.03 * amplitude;

      // Parallax layers: background drifts least, foreground most.
      mouseX += (mouseTargetX - mouseX) * (1 - Math.exp(-dt * 3.2));
      mouseY += (mouseTargetY - mouseY) * (1 - Math.exp(-dt * 3.2));
      const journeyShift = current - 0.5;
      bgLayer.position.x = -mouseX * 0.38 - journeyShift * 0.55;
      bgLayer.position.y = mouseY * 0.14;
      midLayer.position.x = -mouseX * 0.1 - journeyShift * 0.14;
      fgLayer.position.x = -mouseX * 0.55 - journeyShift * 0.85;
      fgLayer.position.y = mouseY * 0.1;
      fgLayer.rotation.z = Math.sin(t * 0.7) * 0.004;

      character.group.position.set(
        x + midLayer.position.x,
        deckY(x) + (0.5 - 0.5 * Math.cos(phase * 2)) * 0.045 * amplitude,
        0,
      );
      character.group.rotation.y = yaw;
      characterLight.position.set(x + midLayer.position.x, deckY(x) + 2.1, 1.7);

      // Living world animation
      riverUniforms.time.value = t;
      clouds.forEach((cloud) => {
        const drift = ((t * cloud.speed + cloud.phase * 4) % 34) - 17;
        cloud.group.position.x = drift;
        cloud.group.position.y = cloud.baseY + Math.sin(t * 0.24 + cloud.phase) * 0.14;
      });
      birds.forEach((bird) => {
        const travel = ((t * bird.speed + bird.offset) % 36) - 18;
        bird.group.position.set(
          travel + bird.flockX,
          bird.baseY + bird.flockY + Math.sin(t * 1.6 + bird.offset * 3) * 0.16,
          bird.z,
        );
        const flap = Math.sin(t * 9 + bird.offset * 5) * 0.55;
        bird.wingL.rotation.z = 0.28 + flap;
        bird.wingR.rotation.z = -0.28 - flap;
      });
      trees.forEach((tree, i) => {
        tree.rotation.z = Math.sin(t * 0.85 + i * 1.35) * 0.018;
        tree.rotation.x = Math.cos(t * 0.62 + i) * 0.01;
      });
      banners.forEach((banner, i) => {
        banner.rotation.y = Math.sin(t * 2.1 + i * 1.4) * 0.3;
      });
      const flag = university.getObjectByName('flag');
      if (flag) flag.rotation.y = Math.sin(t * 2.4) * 0.28;
      const beacon = office.getObjectByName('beacon');
      if (beacon) beacon.scale.setScalar(1 + Math.sin(t * 3) * 0.35);
      // Boat glides along the river, bobbing and rocking
      const boatTravel = ((t * 0.24) % 17) - 8.5;
      boat.position.x = boatTravel;
      boat.position.y = -1.36 + Math.sin(t * 1.7) * 0.045;
      boat.rotation.z = Math.sin(t * 1.35) * 0.045;
      boat.rotation.y = Math.sin(t * 0.5) * 0.08;
      ripples.forEach((ripple) => {
        const cycle = (t * 0.32 + ripple.phase) % 1;
        ripple.mesh.scale.setScalar(0.5 + cycle * 1.35);
        (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = 0.17 * (1 - cycle);
      });
      // Pollen / fireflies drift
      const positions = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i += 1) {
        positions.array[i * 3] =
          particleBase[i * 3] + Math.sin(t * 0.35 + particlePhase[i] * 3) * 0.35;
        positions.array[i * 3 + 1] =
          particleBase[i * 3 + 1] + Math.sin(t * 0.55 + particlePhase[i] * 5) * 0.22;
        positions.array[i * 3 + 2] =
          particleBase[i * 3 + 2] + Math.cos(t * 0.28 + particlePhase[i] * 2) * 0.2;
      }
      positions.needsUpdate = true;

      applyEnvironment(current, x, t);

      // Cinematic camera: gentle dolly-in mid-bridge, pan following him,
      // slight FOV tighten — never enough to feel like motion sickness.
      const follow = portrait ? 0.38 : 0.17;
      const camTargetX = x * follow + mouseX * 0.32;
      camera.position.x += (camTargetX - camera.position.x) * (1 - Math.exp(-dt * 3.4));
      camera.position.y =
        3.65 + Math.sin(current * Math.PI) * 0.32 - mouseY * 0.18;
      camera.position.z = baseDistance - Math.sin(current * Math.PI) * 0.85;
      camera.fov = (portrait ? 46 : 42) - Math.sin(current * Math.PI) * 2.4;
      camera.updateProjectionMatrix();
      camera.lookAt(x * 0.17 + mouseX * 0.18, 1.92 - mouseY * 0.1, 0);

      applyStageDom(current);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' },
    );
    intersection.observe(section);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => {
            const withMaps = m as THREE.MeshStandardMaterial;
            withMaps.map?.dispose();
            withMaps.emissiveMap?.dispose();
            withMaps.bumpMap?.dispose();
            m.dispose();
          });
        }
      });
      glow.dispose();
      cardTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`hero-journey ${mode !== 'webgl' ? 'hero-journey-static' : ''}`}
      id="journey"
      aria-label="CareerStarts — skills should speak louder than resumes"
    >
      <div className="hero-sticky">
        <div className="bridge-stage">
          {mode === 'fallback' ? (
            <Image
              src="/assets/bridge-campus-to-work.png"
              alt="A bridge connecting university life with the modern working world"
              fill
              priority
              sizes="100vw"
              className="bridge-fallback-photo"
            />
          ) : (
            <div ref={mountRef} className="bridge-canvas" aria-hidden="true" />
          )}

          <div className="journey-stages">
            {STAGES.map((stage, i) => (
              <div
                key={stage.title}
                ref={(el) => {
                  stageRefs.current[i] = el;
                }}
                className="journey-stage"
                style={i === 0 ? undefined : { opacity: 0 }}
              >
                <p>{stage.kicker}</p>
                <h2>{stage.title}</h2>
                <span>{stage.body}</span>
              </div>
            ))}
          </div>

          <p ref={hintRef} className="scroll-hint">
            Scroll — walk him across the bridge <ArrowDown size={14} aria-hidden="true" />
          </p>

          <div className="journey-progress" aria-hidden="true">
            <span>University</span>
            <div className="journey-track">
              <div ref={progressRef} className="journey-fill" />
              <span ref={markerRef} className="journey-marker" />
            </div>
            <span>Corporate office</span>
          </div>
        </div>

        <div className="hero-copy">
          <p className="eyebrow">
            <span aria-hidden="true" /> India · Built around capability
          </p>
          <h1>
            Skills should <em>speak louder</em> than resumes.
          </h1>
          <p className="hero-lede">
            A career platform connecting practical skill development, evidence of
            capability and meaningful opportunities.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#ecosystem">
              Explore CareerStarts <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="button button-ghost" href="#why">
              Why a different approach? <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p ref={chipRef} className="hero-chip" aria-hidden="true">
            <span className="hero-chip-dot" />
            <span>Dawn — foundations at university</span>
          </p>
        </div>
      </div>
    </section>
  );
}
