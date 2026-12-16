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
      setLimb('legNear', -sin * 27 * amp - 8 * (1 - amp), 60, 84);
      setLimb('legFar', sin * 27 * amp + 9 * (1 - amp), 56, 84);
      setLimb('shinNear', (6 + 40 * Math.pow(Math.max(0, cos), 1.5)) * amp + 2 * (1 - amp), 60, 116);
      setLimb('shinFar', (6 + 40 * Math.pow(Math.max(0, -cos), 1.5)) * amp + 2 * (1 - amp), 56, 116);
      /* Arms swing opposite the same-side leg; elbows stay softly bent. */
      setLimb('armNear', sin * 21 * amp + 4 * (1 - amp), 63, 46);
      setLimb('armFar', -sin * 21 * amp - 3 * (1 - amp), 57, 46);
      setLimb('foreNear', -(14 + 16 * Math.max(0, -sin)) * amp - 9 * (1 - amp), 63, 70);
      setLimb('foreFar', -(14 + 16 * Math.max(0, sin)) * amp - 9 * (1 - amp), 57, 70);
      /* Body bob (double frequency), slight forward lean while walking,
         backpack lagging the stride. */
      const bob = -(0.5 - 0.5 * Math.cos(walkPhase * 2)) * 3.2 * amp;
      const body = limbRefs.current.body;
      if (body) {
        body.setAttribute(
          'transform',
          `translate(0 ${bob.toFixed(2)}) rotate(${(3.5 * amp).toFixed(2)} 60 84)`,
        );
      }
      const pack = limbRefs.current.pack;
      if (pack) {
        const lag = Math.sin(walkPhase * 2 - 0.8) * 2.4 * amp;
        pack.setAttribute('transform', `rotate(${lag.toFixed(2)} 44 46)`);
      }
      const shadow = limbRefs.current.shadow;
      if (shadow) {
        const stretch = 1 + Math.abs(sin) * 0.35 * amp;
        shadow.setAttribute('transform', `translate(60 154) scale(${stretch.toFixed(3)} 1)`);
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
              <svg viewBox="0 0 120 160" className="bridge2d-guy-svg">
                <defs>
                  <linearGradient id="guy-shirt-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#b7a58c" />
                    <stop offset="0.45" stopColor="#e9ddc9" />
                    <stop offset="1" stopColor="#96805f" />
                  </linearGradient>
                  <linearGradient id="guy-pack-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#241a12" />
                    <stop offset="0.55" stopColor="#4a3826" />
                    <stop offset="1" stopColor="#2e2117" />
                  </linearGradient>
                </defs>
                <ellipse
                  data-limb="shadow"
                  cx="0"
                  cy="0"
                  rx="20"
                  ry="3.6"
                  className="guy-shadow"
                  transform="translate(60 154)"
                />
                <g data-limb="body">
                  {/* far arm */}
                  <g data-limb="armFar">
                    <path d="M57 46 L57 61" className="guy-sleeve guy-far" />
                    <g data-limb="foreFar">
                      <path d="M57 59 L58 83" className="guy-skin-line guy-far" />
                      <circle cx="58" cy="86" r="3.2" className="guy-skin guy-far" />
                    </g>
                  </g>
                  {/* far leg */}
                  <g data-limb="legFar">
                    <path d="M56 84 L56 116" className="guy-thigh guy-far" />
                    <g data-limb="shinFar">
                      <path d="M56 114 L56 144" className="guy-shin guy-far" />
                      <path d="M51 144 h15 q6 0 7 4 q0 3 -4 3 h-18 z" className="guy-shoe guy-far" />
                    </g>
                  </g>
                  {/* dark backpack, as in the original photograph */}
                  <g data-limb="pack">
                    <path
                      d="M48 42 q-13 1 -15 14 l-1 18 q0 12 11 12 h7 q6 0 6 -8 V50 q0 -8 -8 -8z"
                      className="guy-pack"
                    />
                    <path d="M33 59 q11 4 23 1" fill="none" className="guy-pack-seam" />
                    <path d="M40 43 q1 -6 6 -6" fill="none" className="guy-pack-strap" />
                    <path d="M34 50 q-2 17 1 32" fill="none" className="guy-rim guy-rim-soft" />
                  </g>
                  {/* slim torso in a light, backlit shirt */}
                  <path
                    d="M51 40 q10 -5 19 -1 l4 35 q0 7 -8 7 h-8 q-7 0 -7 -7 z"
                    className="guy-shirt"
                  />
                  <path d="M73 44 l2 30" fill="none" className="guy-rim" />
                  <path d="M51 76 h23 v5 h-23 z" className="guy-belt" />
                  <path d="M55 40 q7 5 14 0 l-2 6 q-5 3 -10 0 z" className="guy-collar" />
                  <path d="M52 43 q-3 15 1 30" fill="none" className="guy-pack-strap" />
                  {/* head in warm silhouette: short dark hair, profile nose */}
                  <rect x="59" y="30" width="7" height="11" rx="3" className="guy-skin" />
                  <ellipse cx="64" cy="22" rx="10.5" ry="11.5" className="guy-skin" />
                  <path d="M73 22 l4 3 q-2 2 -4 2 z" className="guy-skin" />
                  <path
                    d="M55 23 q-2 -13 9 -14 q11 -1 11 9 q0 3 -3 2 q-4 -6 -11 -5 q-5 1 -6 8z"
                    className="guy-hair"
                  />
                  <circle cx="60" cy="23" r="2.2" className="guy-skin" />
                  <path d="M74 14 q3 6 1 11" fill="none" className="guy-rim" />
                  {/* near leg */}
                  <g data-limb="legNear">
                    <path d="M60 84 L60 116" className="guy-thigh" />
                    <path d="M64 88 L64 112" className="guy-rim guy-rim-soft" fill="none" />
                    <g data-limb="shinNear">
                      <path d="M60 114 L60 144" className="guy-shin" />
                      <path d="M64 118 L64 141" className="guy-rim guy-rim-soft" fill="none" />
                      <path d="M55 144 h16 q7 0 8 4 q0 3 -4 3 h-20 z" className="guy-shoe" />
                      <path d="M55 150 h23" className="guy-shoe-sole" />
                    </g>
                  </g>
                  {/* near arm */}
                  <g data-limb="armNear">
                    <path d="M63 46 L63 61" className="guy-sleeve" />
                    <g data-limb="foreNear">
                      <path d="M63 59 L64 83" className="guy-skin-line" />
                      <path d="M66 63 L67 80" className="guy-rim guy-rim-soft" fill="none" />
                      <circle cx="64" cy="86" r="3.4" className="guy-skin" />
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
