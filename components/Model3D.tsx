'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Small procedural 3D accent models used across the marketing page
 * (solution steps, trust shield, Career Passport). Each instance renders
 * only while on screen, caps pixel ratio, pauses off-screen and disposes
 * its WebGL resources on unmount. Decorative only: aria-hidden, with all
 * meaning carried by the surrounding HTML copy.
 */

export type ModelVariant = 'book' | 'target' | 'badge' | 'nodes' | 'shield' | 'passport';

function mat(color: number, roughness = 0.6, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

function buildModel(variant: ModelVariant): THREE.Group {
  const g = new THREE.Group();
  switch (variant) {
    case 'book': {
      const cover = box(1.5, 1.95, 0.28, 0x14532d);
      const pages = box(1.36, 1.82, 0.3, 0xfffdf7, 0.07, 0, 0.015);
      const spine = box(0.18, 1.95, 0.34, 0x0b8d43, -0.72, 0, 0);
      const band = box(1.5, 0.3, 0.32, 0xe0a52e, 0, 0.55, 0.01);
      const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 28), mat(0x18b95a, 0.4));
      emblem.rotation.x = Math.PI / 2;
      emblem.position.set(0.05, -0.35, 0.2);
      g.add(cover, pages, spine, band, emblem);
      break;
    }
    case 'target': {
      const rings: Array<[number, number]> = [
        [1.0, 0x14532d],
        [0.76, 0xfffdf7],
        [0.52, 0x18b95a],
        [0.28, 0xe0a52e],
      ];
      rings.forEach(([r, color], i) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16, 40), mat(color, 0.5));
        disc.rotation.x = Math.PI / 2;
        disc.position.z = i * 0.045;
        disc.castShadow = true;
        g.add(disc);
      });
      const arrow = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 10), mat(0x8a5a2b));
      shaft.rotation.z = Math.PI / 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 14), mat(0x102a20, 0.35, 0.4));
      tip.rotation.z = -Math.PI / 2;
      tip.position.x = -0.88;
      const fletchA = box(0.34, 0.3, 0.04, 0xe0a52e, 0.72, 0.14, 0);
      const fletchB = box(0.34, 0.04, 0.3, 0x18b95a, 0.72, 0, 0.14);
      arrow.add(shaft, tip, fletchA, fletchB);
      arrow.position.set(0.85, 0.42, 0.42);
      arrow.rotation.z = 0.5;
      g.add(arrow);
      break;
    }
    case 'badge': {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.2, 40), mat(0x0b8d43, 0.4, 0.2));
      disc.rotation.x = Math.PI / 2;
      disc.castShadow = true;
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.24, 40), mat(0x18b95a, 0.4, 0.2));
      inner.rotation.x = Math.PI / 2;
      // Check mark from two rotated bars
      const short = box(0.16, 0.52, 0.12, 0xfffdf7, -0.26, -0.1, 0.16);
      short.rotation.z = -0.72;
      const long = box(0.16, 0.92, 0.12, 0xfffdf7, 0.18, 0.08, 0.16);
      long.rotation.z = 0.72;
      const ribbonL = box(0.34, 0.85, 0.08, 0xe0a52e, -0.38, -1.12, -0.05);
      ribbonL.rotation.z = 0.22;
      const ribbonR = box(0.34, 0.85, 0.08, 0x14532d, 0.38, -1.12, -0.05);
      ribbonR.rotation.z = -0.22;
      g.add(disc, inner, short, long, ribbonL, ribbonR);
      break;
    }
    case 'nodes': {
      const points = [
        new THREE.Vector3(-0.95, -0.55, 0),
        new THREE.Vector3(-0.3, 0.55, 0.25),
        new THREE.Vector3(0.55, -0.35, -0.15),
        new THREE.Vector3(0.95, 0.7, 0.15),
        new THREE.Vector3(0.05, -0.95, 0.3),
      ];
      const colors = [0x14532d, 0x18b95a, 0xe0a52e, 0x0b8d43, 0x7fc8b4];
      const links: Array<[number, number]> = [
        [0, 1],
        [1, 2],
        [2, 3],
        [1, 3],
        [0, 4],
        [4, 2],
      ];
      links.forEach(([a, b]) => {
        const from = points[a];
        const to = points[b];
        const length = from.distanceTo(to);
        const link = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, length, 8),
          mat(0x9db8a4, 0.5),
        );
        link.position.copy(from).add(to).multiplyScalar(0.5);
        link.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          to.clone().sub(from).normalize(),
        );
        g.add(link);
      });
      points.forEach((p, i) => {
        const node = new THREE.Mesh(new THREE.SphereGeometry(i === 3 ? 0.34 : 0.27, 24, 18), mat(colors[i], 0.4));
        node.position.copy(p);
        node.castShadow = true;
        g.add(node);
      });
      break;
    }
    case 'shield': {
      const shape = new THREE.Shape();
      shape.moveTo(0, 1.15);
      shape.lineTo(0.85, 0.82);
      shape.lineTo(0.85, -0.1);
      shape.quadraticCurveTo(0.85, -0.85, 0, -1.2);
      shape.quadraticCurveTo(-0.85, -0.85, -0.85, -0.1);
      shape.lineTo(-0.85, 0.82);
      shape.closePath();
      const shield = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }),
        mat(0x14532d, 0.38, 0.25),
      );
      shield.position.z = -0.15;
      shield.castShadow = true;
      const innerShape = new THREE.Shape();
      innerShape.moveTo(0, 0.88);
      innerShape.lineTo(0.62, 0.62);
      innerShape.lineTo(0.62, -0.08);
      innerShape.quadraticCurveTo(0.62, -0.64, 0, -0.92);
      innerShape.quadraticCurveTo(-0.62, -0.64, -0.62, -0.08);
      innerShape.lineTo(-0.62, 0.62);
      innerShape.closePath();
      const inner = new THREE.Mesh(
        new THREE.ExtrudeGeometry(innerShape, { depth: 0.12, bevelEnabled: false }),
        mat(0x18b95a, 0.4, 0.2),
      );
      inner.position.z = 0.2;
      const short = box(0.17, 0.55, 0.1, 0xfffdf7, -0.24, -0.08, 0.38);
      short.rotation.z = -0.72;
      const long = box(0.17, 0.95, 0.1, 0xfffdf7, 0.18, 0.1, 0.38);
      long.rotation.z = 0.72;
      g.add(shield, inner, short, long);
      break;
    }
    case 'passport': {
      const cover = box(1.55, 2.15, 0.24, 0x14532d);
      const pages = box(1.44, 2.04, 0.26, 0xfffdf7, 0.06, 0, -0.01);
      const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 14, 40), mat(0xe0a52e, 0.35, 0.45));
      emblem.position.set(0, 0.42, 0.16);
      const emblemCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), mat(0x18b95a, 0.4));
      emblemCore.position.set(0, 0.42, 0.18);
      const lineA = box(0.95, 0.09, 0.05, 0xe0a52e, 0, -0.38, 0.15);
      const lineB = box(0.7, 0.09, 0.05, 0xfffdf7, 0, -0.62, 0.15);
      const chip = box(0.34, 0.26, 0.05, 0xe0a52e, -0.42, -0.88, 0.15);
      g.add(pages, cover, emblem, emblemCore, lineA, lineB, chip);
      break;
    }
  }
  return g;
}

export default function Model3D({
  variant,
  className = '',
}: {
  variant: ModelVariant;
  className?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // Decorative: surrounding copy still carries the meaning.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 0.4, 6.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xfff6e0, 0x9db8a4, 1.15));
    const key = new THREE.DirectionalLight(0xffe3b3, 2.0);
    key.position.set(3.5, 5, 6);
    key.castShadow = true;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfe8c8, 0.5);
    fill.position.set(-5, 2, 4);
    scene.add(fill);

    const model = buildModel(variant);
    model.rotation.y = -0.35;
    scene.add(model);

    // Soft ground shadow catcher
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 32),
      new THREE.ShadowMaterial({ opacity: 0.18 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.45;
    ground.receiveShadow = true;
    scene.add(ground);
    model.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.castShadow = true;
    });

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    let raf = 0;
    let visible = false;
    let spinBoost = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;

    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.9;
      targetTiltX = -((event.clientY - rect.top) / rect.height - 0.5) * 0.6;
      spinBoost = Math.min(2.2, spinBoost + 0.25);
    };
    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };
    if (!reduced) {
      mount.addEventListener('pointermove', onPointerMove);
      mount.addEventListener('pointerleave', onPointerLeave);
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = now / 1000;
      spinBoost *= 0.96;
      tiltX += (targetTiltX - tiltX) * 0.08;
      tiltY += (targetTiltY - tiltY) * 0.08;
      model.rotation.y = -0.35 + Math.sin(t * 0.55) * 0.38 + tiltY + spinBoost * Math.sin(t * 2.2) * 0.25;
      model.rotation.x = tiltX + Math.sin(t * 0.8) * 0.05;
      model.position.y = Math.sin(t * 1.25) * 0.09;
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };

    const intersection = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !visible) {
          visible = true;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(frame);
        } else if (!isVisible) {
          visible = false;
        }
      },
      { rootMargin: '80px' },
    );
    intersection.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [variant]);

  return <div ref={mountRef} className={`model-3d ${className}`} aria-hidden="true" />;
}
