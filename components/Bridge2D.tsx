'use client';

import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Hero + scroll-driven 2D bridge journey.
 *
 * The scene is the original bridge photograph (university left, arched
 * bridge, glass corporate towers right, sunset) used as a full-bleed 2D
 * image. The man baked into the photograph is covered by a feathered
 * sky patch matched to the photo, so the only person on the bridge is
 * the animated 2D character: a slim, backlit side-profile young man
 * matching the original photograph's walker (light shirt, dark
 * trousers and backpack, warm silhouette at the photo's own scale)
 * whose legs and arms swing in a walk cycle as scrolling carries him
 * from the university to the corporate office. Scrolling back up flips
 * him around and he walks back towards college. He only walks while
 * scroll progress is changing and eases into a standing pose at rest.
 *
 * The stage text card travels with him: it starts under him at the
 * bottom-left ("Where you begin."), slides along beneath him as he
 * crosses ("What you can do."), and ends at the bottom-right near the
 * office ("Where you go."), reversing with him on the way back.
 *
 * On narrow screens the photograph pans (camera follow) so the
 * university, bridge and office each get their moment and he never
 * walks off-screen. Copy is real HTML text; the scene is decorative.
 * Reduced-motion users get a static scene with all three stage texts.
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

/* Photograph geometry (fractions of the 1492×1054 source image). */
const IMG_W = 1492;
const IMG_H = 1054;
const DECK_Y = 0.688; // bridge deck surface the feet stand on
const START_X = 0.15; // in front of the university
const END_X = 0.87; // in front of the corporate office
/* The man baked into the photo, covered by the sky patch. */
const PATCH = { x0: 0.452, x1: 0.538, y0: 0.575, y1: 0.694 };

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Bridge2D() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const patchRef = useRef<HTMLDivElement>(null);
  const guyRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stemRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const limbRefs = useRef<Record<string, SVGGraphicsElement | null>>({});

  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    stage.querySelectorAll<SVGGraphicsElement>('[data-limb]').forEach((el) => {
      if (el.dataset.limb) limbRefs.current[el.dataset.limb] = el;
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let visible = true;
    let lastTime = performance.now();
    let current = reduced ? 0.5 : 0;
    let previous = current;
    let walkPhase = 0.6;
    let amplitude = 0;
    let facing = 1;
    let cardX: number | null = null;

    const targetProgress = () => {
      if (reduced) return 0.5;
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return clamp(-rect.top / scrollable, 0, 1);
    };

    const setLimb = (name: string, angle: number, cx: number, cy: number) => {
      const el = limbRefs.current[name];
      if (el) el.setAttribute('transform', `rotate(${angle.toFixed(2)} ${cx} ${cy})`);
    };

    const layout = (progress: number, dt: number) => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      const mobile = W < 640;

      /* Cover-fit the photograph with a little extra zoom, then pan it
         so the guy stays in frame (camera follow on narrow screens). */
      const zoom = mobile ? 1.14 : 1.03;
      const scale = Math.max(W / IMG_W, H / IMG_H) * zoom;
      const imgW = IMG_W * scale;
      const imgH = IMG_H * scale;
      const guyImgX = lerp(START_X, END_X, progress) * imgW;
      const desiredGuyX = lerp(mobile ? 0.32 : 0.16, mobile ? 0.68 : 0.84, progress) * W;
      const offsetX = clamp(desiredGuyX - guyImgX, Math.min(0, W - imgW), 0);
      const deckTargetY = (mobile ? 0.6 : 0.605) * H;
      const offsetY = clamp(deckTargetY - DECK_Y * imgH, Math.min(0, H - imgH), 0);
      const guyX = offsetX + guyImgX;
      const deckY = offsetY + DECK_Y * imgH;

      if (photoRef.current) {
        const s = photoRef.current.style;
        s.width = `${imgW}px`;
        s.height = `${imgH}px`;
        s.transform = `translate(${offsetX}px, ${offsetY}px)`;
      }
      if (patchRef.current) {
        const s = patchRef.current.style;
        s.left = `${offsetX + PATCH.x0 * imgW}px`;
        s.top = `${offsetY + PATCH.y0 * imgH}px`;
        s.width = `${(PATCH.x1 - PATCH.x0) * imgW}px`;
        s.height = `${(PATCH.y1 - PATCH.y0) * imgH}px`;
      }
      if (guyRef.current) {
        guyRef.current.style.transform = `translate(${guyX}px, ${deckY}px)`;
      }

      /* Travelling text card: under him, clamped on-screen, with a
         gentle lag so it feels attached rather than glued. */
      const card = cardRef.current;
      if (card && !reduced) {
        const cardW = card.offsetWidth;
        const cardH = card.offsetHeight;
        const margin = mobile ? 12 : 20;
        const rightMargin = mobile ? 12 : 88; // clear the chapter rail
        const targetCardX = clamp(
          guyX - cardW / 2,
          margin,
          Math.max(margin, W - cardW - rightMargin),
        );
        if (cardX === null) cardX = targetCardX;
        cardX += (targetCardX - cardX) * (1 - Math.exp(-dt * 6));
        if (Math.abs(targetCardX - cardX) < 0.4) cardX = targetCardX;
        const cardTop = Math.min(deckY + (mobile ? 12 : 18), H - cardH - (mobile ? 58 : 74));
        card.style.transform = `translate(${cardX}px, ${cardTop}px)`;
        if (stemRef.current) {
          const s = stemRef.current.style;
          s.left = `${guyX}px`;
          s.top = `${deckY + 4}px`;
          s.height = `${Math.max(0, cardTop - deckY - 2)}px`;
          s.opacity = cardTop - deckY > 14 ? '1' : '0';
        }
      }

      /* Stage text crossfade by journey position. */
      const centres = [0.07, 0.5, 0.93];
      stageRefs.current.forEach((el, i) => {
        if (!el) return;
        if (reduced) {
          el.style.opacity = '1';
          el.style.transform = 'none';
          return;
        }
        const distance = Math.abs(progress - centres[i]);
        const opacity = clamp(1 - Math.max(0, distance - 0.14) / 0.13, 0, 1);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${(1 - opacity) * 14}px)`;
        el.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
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
    };

    const pose = () => {
      const amp = amplitude;
      const sin = Math.sin(walkPhase);
      const cos = Math.cos(walkPhase);
      /* Legs: opposite swing; knees bend as each leg swings through. */
      setLimb('legNear', -sin * 25 * amp - 13 * (1 - amp), 61, 94);
      setLimb('legFar', sin * 25 * amp + 15 * (1 - amp), 57, 94);
      setLimb('shinNear', (4 + 38 * Math.pow(Math.max(0, cos), 1.5)) * amp + 5 * (1 - amp), 61, 136);
      setLimb('shinFar', (4 + 38 * Math.pow(Math.max(0, -cos), 1.5)) * amp + 3 * (1 - amp), 57, 136);
      /* Arms swing opposite the same-side leg; elbows stay softly bent. */
      setLimb('armNear', sin * 19 * amp - 7 * (1 - amp), 64, 47);
      setLimb('armFar', -sin * 19 * amp + 5 * (1 - amp), 59, 47);
      setLimb('foreNear', -(10 + 15 * Math.max(0, -sin)) * amp - 12 * (1 - amp), 64, 74);
      setLimb('foreFar', -(10 + 15 * Math.max(0, sin)) * amp - 8 * (1 - amp), 59, 74);
      /* Body bob (double frequency), slight forward lean while walking,
         backpack lagging the stride. */
      const bob = -(0.5 - 0.5 * Math.cos(walkPhase * 2)) * 3.2 * amp;
      const body = limbRefs.current.body;
      if (body) {
        body.setAttribute(
          'transform',
          `translate(0 ${bob.toFixed(2)}) rotate(${(2.6 * amp).toFixed(2)} 60 94)`,
        );
      }
      const pack = limbRefs.current.pack;
      if (pack) {
        const lag = Math.sin(walkPhase * 2 - 0.8) * 2.4 * amp;
        pack.setAttribute('transform', `rotate(${lag.toFixed(2)} 52 48)`);
      }
      const shadow = limbRefs.current.shadow;
      if (shadow) {
        const stretch = 1 + Math.abs(sin) * 0.35 * amp;
        shadow.setAttribute('transform', `translate(60 187) scale(${stretch.toFixed(3)} 1)`);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible && !reduced) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgress();
      const blend = 1 - Math.exp(-dt * 5.4);
      current += (target - current) * blend;
      if (Math.abs(target - current) < 0.0004) current = target;

      const delta = current - previous;
      previous = current;

      /* Facing follows scroll direction; the flip transition turns him. */
      if (!reduced && Math.abs(delta) > 0.00004) {
        const nextFacing = delta > 0 ? 1 : -1;
        if (nextFacing !== facing) {
          facing = nextFacing;
          if (flipRef.current) {
            flipRef.current.style.transform = `scaleX(${facing})`;
          }
        }
      }

      /* Walk only while progress changes; ease to a standing pose. */
      const speed = Math.abs(delta) / dt; // progress per second
      const targetAmplitude = reduced ? 0 : clamp(speed * 3.4, 0, 1);
      amplitude += (targetAmplitude - amplitude) * (1 - Math.exp(-dt * 6));
      if (amplitude < 0.003) amplitude = 0;
      const guyHeight = guyRef.current?.offsetHeight ?? 118;
      const travelledPx = Math.abs(delta) * stage.clientWidth * 0.72;
      walkPhase += (travelledPx / (guyHeight * 0.82)) * Math.PI * 2;

      layout(current, dt);
      pose();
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
      intersection.disconnect();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className={`hero-journey ${reducedMotion ? 'hero-journey-static' : ''}`}
      id="journey"
      aria-label="CareerStarts — skills should speak louder than resumes"
    >
      <div className="hero-sticky">
        <div ref={stageRef} className="bridge-stage bridge2d-stage">
          {/* The original 2D bridge photograph as the scene. */}
          <div ref={photoRef} className="bridge2d-photo" aria-hidden="true">
            <Image
              src="/assets/bridge-campus-to-work.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="bridge2d-photo-img"
            />
          </div>
          {/* Feathered sky patch covering the man baked into the photo,
              so the animated 2D guy is the only person on the bridge. */}
          <div ref={patchRef} className="bridge2d-patch" aria-hidden="true" />
          <div className="bridge2d-sunwash" aria-hidden="true" />
          <svg className="bridge2d-birds" viewBox="0 0 1440 220" aria-hidden="true">
            <g className="bridge2d-bird bridge2d-bird-a">
              <path d="M0 10 Q7 2 14 9 Q21 2 28 10" fill="none" strokeWidth="2.4" />
            </g>
            <g className="bridge2d-bird bridge2d-bird-b">
              <path d="M0 8 Q6 1 12 7 Q18 1 24 8" fill="none" strokeWidth="2" />
            </g>
            <g className="bridge2d-bird bridge2d-bird-c">
              <path d="M0 7 Q5 1 10 6 Q15 1 20 7" fill="none" strokeWidth="1.8" />
            </g>
          </svg>

          {/* The animated 2D guy, feet planted on the deck line. */}
          <div ref={guyRef} className="bridge2d-guy" aria-hidden="true">
            <div ref={flipRef} className="bridge2d-guy-flip">
              <svg viewBox="0 0 120 190" className="bridge2d-guy-svg">
                <defs>
                  <linearGradient id="guy-shirt-grad" x1="0" y1="0" x2="1" y2="0.25">
                    <stop offset="0" stopColor="#6b5d4b" />
                    <stop offset="0.38" stopColor="#a3937a" />
                    <stop offset="0.78" stopColor="#bfb096" />
                    <stop offset="1" stopColor="#8d7a5e" />
                  </linearGradient>
                  <linearGradient id="guy-skin-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#3c2417" />
                    <stop offset="0.72" stopColor="#5d3a24" />
                    <stop offset="1" stopColor="#8a5a34" />
                  </linearGradient>
                  <linearGradient id="guy-trouser-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#2e2118" />
                    <stop offset="0.75" stopColor="#4d3a2a" />
                    <stop offset="1" stopColor="#6d5138" />
                  </linearGradient>
                  <linearGradient id="guy-pack-grad" x1="0" y1="0" x2="1" y2="0.2">
                    <stop offset="0" stopColor="#17100b" />
                    <stop offset="0.62" stopColor="#33251a" />
                    <stop offset="1" stopColor="#4c3826" />
                  </linearGradient>
                  <filter id="guy-soften" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="0.35" />
                  </filter>
                </defs>
                <ellipse
                  data-limb="shadow"
                  cx="0"
                  cy="0"
                  rx="23"
                  ry="3.2"
                  className="guy-shadow"
                  transform="translate(60 187)"
                />
                <g data-limb="body" filter="url(#guy-soften)">
                  {/* Far arm: mostly in shadow behind the torso. */}
                  <g data-limb="armFar">
                    <path className="guy-sleeve-shape guy-far" d="M54.5 44.5 C57 42.8 61.5 43.2 62.8 46 L61.8 63.5 C61.4 67 56.8 67.4 55.6 64.2 L53.8 49 C53.5 47 53.7 45.5 54.5 44.5 Z" />
                    <g data-limb="foreFar">
                      <path className="guy-forearm guy-far" d="M55.8 62.5 L61.6 63.8 L60.8 88 C60.5 91.5 56.2 91.8 55.5 88.4 Z" />
                      <path className="guy-hand guy-far" d="M55.4 87.5 C57.8 86.4 60.7 87.2 61 89.8 C61.2 93 59.8 96.4 57.8 96.8 C55.9 97.1 54.7 94.6 54.6 91.6 C54.6 89.7 54.8 88.3 55.4 87.5 Z" />
                    </g>
                  </g>
                  {/* Far leg: long, tapered trouser leg, darker than near. */}
                  <g data-limb="legFar">
                    <path className="guy-thigh-shape guy-far" d="M50.6 91.5 C53.8 89.6 60.8 90 62.4 94.2 L61 132.8 C60.5 138 52.8 138.4 51.8 133.2 L49.8 97.8 C49.6 94.8 49.8 92.5 50.6 91.5 Z" />
                    <g data-limb="shinFar">
                      <path className="guy-shin-shape guy-far" d="M52 131.8 C54.6 130.4 59.8 130.9 60.8 133.8 L59.6 171.8 C59.3 176 53.2 176.4 52.4 172.5 L51 137.2 C50.9 134.6 51.2 132.6 52 131.8 Z" />
                      <path className="guy-shoe guy-far" d="M52.4 171.8 C56 170.9 60 172 64.8 174.8 C69 177.2 73.4 178.8 74.8 180.8 C75.9 182.4 74.3 184.2 70.6 184.4 L53.2 184.8 C50.6 184.8 49.7 182.9 50.4 180.1 C51 177.2 51.6 174.2 52.4 171.8 Z" />
                    </g>
                  </g>
                  {/* Dark backpack riding high on his back, as photographed. */}
                  <g data-limb="pack">
                    <path className="guy-pack" d="M53.5 42.5 C45.5 41.2 38.2 45.2 35.8 53 C33.4 60.8 33.2 73.8 35.2 83 C36.8 90.2 42 94 48.8 93.6 L54.8 93.2 C57.8 93 59 90.6 59 86.8 L58.4 50.5 C58.2 45.8 56.4 43.2 53.5 42.5 Z" />
                    <path className="guy-pack-pocket" d="M38.8 68.5 C43.5 66.8 50.8 67 55.6 69 L55.2 84.8 C55 88.6 52.8 90.4 48.8 90.5 C43.8 90.6 39.8 88.4 38.7 84.2 C37.8 79.5 38 73.2 38.8 68.5 Z" />
                    <path className="guy-rim guy-rim-soft" fill="none" d="M39.5 52 C37.8 61.5 37.6 73.5 39.2 83" />
                    <path className="guy-pack-strap" fill="none" d="M52 44.5 C55.5 41.8 60.5 41.5 63.5 44.2" />
                  </g>
                  {/* Slim torso: light shirt, sloping shoulder, narrow waist. */}
                  <path className="guy-shirt" d="M53.8 39 C59.5 35.8 67.5 36.2 70.8 40.2 C74.6 43.2 75.4 49.5 74.6 59 L72 87 C70.2 92.4 67.2 95 62.4 95.4 L55.4 95.8 C51.8 95.9 49.8 93.2 49.9 88.8 L50.8 55.5 C51.1 47.2 51.9 41.4 53.8 39 Z" />
                  <path className="guy-shirt-shade" d="M50.8 55.5 L49.9 88.8 C49.8 93.2 51.8 95.9 55.4 95.8 L58.2 95.6 C56.4 78 56 58.5 56.8 41.8 C53.8 43.6 51.4 48.6 50.8 55.5 Z" />
                  <path className="guy-rim" fill="none" d="M73.8 45 C74.8 58 73.8 74 72.2 87" />
                  <path className="guy-pack-strap" fill="none" d="M56.5 41.5 C54.8 55 54.6 72 55.8 89" />
                  {/* Head: small adult profile in warm shadow, short dark hair,
                      no cartoon facial features — as in the photograph. */}
                  <g transform="translate(62 36) scale(0.9) translate(-62 -36)"><path className="guy-neck" d="M57.8 30.5 L66.2 30.8 L67.4 42.5 C65 45.2 59.4 45.4 57 42.8 Z" />
                  <path className="guy-head" d="M56.8 33 C54.6 29.2 53.8 23 55.2 17.6 C56.6 12.2 60.4 9 65.2 9.4 C69.8 9.8 72.8 12.8 73.2 17 L73.6 19.8 L75.8 23.6 C76.3 24.5 75.7 25.4 74.6 25.6 L73.7 25.8 L74 28 C74.1 29.7 73.1 31 71.4 31.8 L67.6 33.6 C64 35 58.8 34.8 56.8 33 Z" />
                  <path className="guy-hair" d="M54.6 21 C54.1 14.6 58 9 64.4 8.5 C69.9 8.1 73.7 11.2 74.1 16.2 L73.9 19.2 C72.1 15.6 69.2 13.7 65.7 14 C61.8 14.4 58.7 16.6 57.3 20.2 L56.3 26.2 C55.3 24.7 54.9 22.9 54.6 21 Z" />
                  <path className="guy-rim" fill="none" d="M73.4 17.2 L73.8 20 L75.6 23.6" /></g>
                  {/* Near leg: long stride leg with tapered thigh and calf. */}
                  <g data-limb="legNear">
                    <path className="guy-thigh-shape" d="M54.4 91.2 C57.8 89.2 65.4 89.6 67.2 93.8 L65.6 133 C65.1 138.4 56.8 138.8 55.7 133.6 L53.4 97.8 C53.2 94.8 53.5 92.3 54.4 91.2 Z" />
                    <g data-limb="shinNear">
                      <path className="guy-shin-shape" d="M55.9 132 C58.6 130.5 64.4 131 65.5 134 L64.1 172 C63.8 176.2 57.2 176.6 56.3 172.7 L54.8 137.4 C54.7 134.8 55 132.8 55.9 132 Z" />
                      <path className="guy-rim guy-rim-soft" fill="none" d="M64.6 137.5 L63.4 169.5" />
                      <path className="guy-shoe" d="M56.4 172 C60.2 171 64.6 172.2 69.8 175.2 C74.2 177.8 79.2 179.4 80.8 181.6 C82 183.3 80.3 185.2 76.4 185.4 L57.2 185.8 C54.4 185.8 53.4 183.8 54.2 180.8 C54.9 177.8 55.5 174.4 56.4 172 Z" />
                      <path className="guy-shoe-sole" fill="none" d="M55 184.7 L79.2 184.4" />
                    </g>
                  </g>
                  {/* Near arm: short light sleeve, slim forearm, relaxed hand. */}
                  <g data-limb="armNear">
                    <path className="guy-sleeve-shape" d="M58.8 43.6 C62.2 41.4 68 42 69.8 45.8 L68.6 65.2 C68.2 69.6 61.6 70 60.1 66 L57.8 49.5 C57.5 46.8 57.8 44.6 58.8 43.6 Z" />
                    <g data-limb="foreNear">
                      <path className="guy-forearm" d="M60.4 64 L68.2 65.4 L67.1 90.8 C66.7 95 60.6 95.4 59.8 91.2 Z" />
                      <path className="guy-rim guy-rim-soft" fill="none" d="M66.8 68 L66.1 88" />
                      <path className="guy-hand" d="M60.5 90 C63.2 88.8 66.4 89.8 66.8 92.8 C67.1 96.4 65.5 100.2 63.2 100.7 C61 101.1 59.7 98.4 59.6 95 C59.5 92.8 59.8 90.9 60.5 90 Z" />
                    </g>
                  </g>
                </g>
              </svg>
            </div>
          </div>

          {/* Connector from his feet down to the travelling card. */}
          <div ref={stemRef} className="bridge2d-stem" aria-hidden="true" />

          {/* Travelling stage text card — moves alongside him. */}
          <div ref={cardRef} className="journey-stages bridge2d-card">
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
        </div>
      </div>
    </section>
  );
}
