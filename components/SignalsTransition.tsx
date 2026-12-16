'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Scroll transition into "03 / Why now — The gap is measurable" plus
 * the section's reconstructing-bridge background.
 *
 * Sequence (calculator is time-based, bridge is scroll-driven):
 *  1. As soon as the section starts entering the viewport from the
 *     disconnected page above, a blurred veil covers the screen and
 *     a calculator pops up centre-screen and starts calculating
 *     automatically — no further scrolling needed. Over ~2 seconds
 *     it cycles faster and faster through the very statistics the
 *     section is about to show, visibly overloading (flashing keys,
 *     flickering display, intensifying shake).
 *  2. At the 2-second mark the calculator bursts into a spray of
 *     numbers/symbols, the blur clears and the statistics page —
 *     already right there, no scroll runway — is revealed beneath.
 *     Scrolling back up above the section re-arms it for a replay;
 *     anchor jumps and entry from below skip straight to revealed.
 *  3. Behind the statistics, the broken bridge from the previous
 *     section is slowly reconstructed as the user scrolls — deck
 *     segments, arch pieces, a support pillar, scaffolding and a
 *     crane lowering the next segment. It is deliberately NEVER
 *     finished: the final segment stays dangling from the crane and
 *     a portion of the deck/railing remains broken at the end of
 *     the page (reconstruction caps at ~82%).
 *
 * Decorative only (aria-hidden, pointer-events none, scroll is
 * never trapped); the statistics content stays in normal DOM
 * order. Reduced motion: no veil/calculator, the bridge is shown
 * statically part-rebuilt, stats fully readable.
 */

/** Total trigger → burst/reveal duration. */
const CALC_DURATION_MS = 2000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = (t: number) => {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

/** Display segments: the section's own sourced figures, counted up. */
const SEGMENTS = [
  { label: 'Employability', formula: 'graduates rated employable', from: 0, to: 42.6, decimals: 1, prefix: '', suffix: '%' },
  { label: 'Day-1 readiness', formula: 'corporates vs students', from: 9, to: 68, decimals: 0, prefix: '9% vs ', suffix: '%' },
  { label: 'Not industry-ready', formula: 'surveyed HEIs reporting', from: 0, to: 75, decimals: 0, prefix: '~', suffix: '%' },
  { label: 'Beyond CGPA', formula: 'fully moved away from CGPA', from: 0, to: 21, decimals: 0, prefix: '', suffix: '%' },
];

const KEYS = [
  '7', '8', '9', '÷',
  '4', '5', '6', '×',
  '1', '2', '3', '−',
  '0', '.', '%', '+',
  'C', '⌫', '=',
];

/** Deterministic burst particles (numbers/symbols, brand colours). */
const PARTICLES = Array.from({ length: 46 }, (_, i) => {
  const angle = i * 2.39996 + 0.4; // golden-angle spread
  const radius = 150 + ((i * 137) % 330);
  const symbols = ['%', '+', '=', '42.6', '68', '75', '21', '✦', '9', '÷', '×', '·'];
  const colors = ['#e0a52e', '#a8d9a9', '#18b95a', '#fffdf7'];
  return {
    symbol: symbols[i % symbols.length],
    color: colors[i % colors.length],
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.78 - 40,
    size: 13 + ((i * 53) % 20),
    spin: ((i * 97) % 260) - 130,
    delay: (i % 7) * 0.035,
  };
});

export default function SignalsTransition({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const cableRef = useRef<SVGLineElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const formulaRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const keyRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const particleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pieceRefs = useRef<(SVGGElement | null)[]>([]);
  const guyRef = useRef<SVGGElement>(null);
  const craneLoadRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) section.classList.add('is-armed');

    pieceRefs.current = Array.from(
      section.querySelectorAll<SVGGElement>('.rebuild-piece'),
    );
    let raf = 0;
    let visible = true;
    // Calculator state machine: idle (armed above the section) ->
    // playing (2s time-based overload + burst) -> done (revealed).
    // Scrolling back up above the section resets done/playing to
    // idle so the next entry from the disconnected page replays it.
    type CalcState = 'idle' | 'playing' | 'done';
    let state: CalcState = reduced ? 'done' : 'idle';
    let startTime = 0;
    let finishTimer = 0;
    let p = reduced ? 1 : 0; // calculator timeline progress
    let q = reduced ? 0.72 : 0; // bridge reconstruction progress
    let lastKeyStep = -1;
    let lastLabel = '';
    let prevTop = section.getBoundingClientRect().top;
    let suppressUntil = 0; // anchor jumps skip straight to revealed

    const setState = (next: CalcState) => {
      state = next;
      section.dataset.calcState = next;
    };
    setState(state);

    const finish = (now: number) => {
      window.clearTimeout(finishTimer);
      if (state === 'playing') {
        section.dataset.calcDurationMs = String(Math.round(now - startTime));
      }
      p = 1;
      setState('done');
    };
    const reset = () => {
      window.clearTimeout(finishTimer);
      p = 0;
      lastKeyStep = -1;
      lastLabel = '';
      delete section.dataset.calcDurationMs;
      setState('idle');
    };

    // Anchor nav ("Why now") must land usable: never trap the user
    // in blur on a jump. Suppress the trigger briefly after an
    // anchor click / hash change to this section.
    const suppress = () => {
      suppressUntil = performance.now() + 3000;
      if (state === 'idle') finish(performance.now());
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href$="#signals"]');
      if (anchor) suppress();
    };
    const onHashChange = () => {
      if (window.location.hash === '#signals') suppress();
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHashChange);
    if (window.location.hash === '#signals') suppress();

    // If the page loads already at/past the section (reload mid-page,
    // anchor landing, entry from below), reveal immediately.
    if (!reduced && state === 'idle' && prevTop <= window.innerHeight * 0.82) {
      finish(performance.now());
    }

    const checkPosition = () => {
      if (reduced) return;
      const vh = window.innerHeight;
      const rect = section.getBoundingClientRect();
      const top = rect.top;
      const triggerY = vh * 0.82; // section begins entering viewport
      if (state === 'idle') {
        const crossingDown = prevTop > triggerY && top <= triggerY;
        if (crossingDown && top > -vh * 0.45) {
          if (performance.now() < suppressUntil) {
            finish(performance.now());
          } else {
            // Start calculating NOW; the 2s timeline runs on time,
            // whether or not the user keeps scrolling.
            startTime = performance.now();
            section.dataset.calcTriggerAt = String(Math.round(startTime));
            setState('playing');
            // Guarantee the reveal at 2s even if rAF is throttled.
            finishTimer = window.setTimeout(
              () => finish(performance.now()),
              CALC_DURATION_MS,
            );
          }
        } else if (top <= -vh * 0.45) {
          // Jumped deep into/past the section, or entered from
          // below: reveal, never blur-trap.
          finish(performance.now());
        }
      } else if (top > vh * 0.98) {
        // Back above the section (disconnected page): re-arm.
        reset();
      } else if (state === 'playing' && rect.bottom < 0) {
        // Scrolled right past during the 2s: reveal instantly.
        finish(performance.now());
      }
      prevTop = top;
    };
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition);

    const bridgeTarget = () => {
      if (reduced) return 0.72;
      const vh = window.innerHeight;
      const rect = section.getBoundingClientRect();
      const d = -rect.top; // px scrolled past the section top
      // Reconstruction runs while the stats are read, finishing its
      // (capped) journey as the section bottom nears the viewport.
      const qEnd = Math.max(240, rect.height - vh * 0.72);
      return clamp01((d + vh * 0.05) / qEnd);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (state === 'playing') {
        p = clamp01((now - startTime) / CALC_DURATION_MS);
        if (p >= 1) finish(now);
      }
      if (overlayRef.current) {
        overlayRef.current.style.visibility =
          state === 'playing' ? 'visible' : 'hidden';
      }
      if (!visible && state !== 'playing' && !reduced) return;
      const qT = bridgeTarget();
      q += (qT - q) * 0.09;
      if (Math.abs(qT - q) < 0.0004) q = qT;

      /* ----- calculator transition (2s timeline) ----- */
      // 0-140ms pop in, 100ms-1.36s calculating (accelerating),
      // 1.24-1.64s overload, 1.64-2s burst + reveal.
      const pop = easeOutBack(clamp01(p / 0.07));
      const calcPhase = clamp01((p - 0.05) / 0.63);
      const anticipation = clamp01((p - 0.62) / 0.2);
      const burst = clamp01((p - 0.82) / 0.18);
      const burstEase = easeOutCubic(burst);
      const veilIn = clamp01(p / 0.06);

      if (veilRef.current) {
        const blur = 16 * veilIn * (1 - burstEase);
        veilRef.current.style.opacity = String(0.55 * veilIn * (1 - burstEase));
        veilRef.current.style.backdropFilter = `blur(${blur.toFixed(1)}px) saturate(1.15)`;
        veilRef.current.style.setProperty('-webkit-backdrop-filter', `blur(${blur.toFixed(1)}px) saturate(1.15)`);
      }
      if (calcRef.current) {
        const idleBob = Math.sin(now / 620) * 5 * (1 - burst) * (1 - anticipation);
        // Shake builds through the calculation and turns violent
        // as it overloads, right before the burst.
        const shakeAmp = burst > 0
          ? 0
          : Math.pow(calcPhase, 3) * 2.2 + anticipation * 4.6;
        const shakeX = Math.sin(now / 29) * shakeAmp;
        const shakeY = Math.cos(now / 37) * shakeAmp * 0.6;
        const tilt = lerp(-5, -1.5, calcPhase) + Math.sin(now / 900) * 0.7 + burst * 7;
        const scale = Math.max(0.001, pop) * (1 + anticipation * 0.06 + burst * 0.5);
        calcRef.current.style.transform =
          `translate(${shakeX.toFixed(1)}px, ${(idleBob + shakeY - burst * 26).toFixed(1)}px) ` +
          `rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        calcRef.current.style.opacity = String(clamp01(pop) * (1 - burst * 1.25));
        const heatFlicker = anticipation > 0
          ? 1 + anticipation * (0.14 + 0.1 * Math.sin(now / 31))
          : 1;
        calcRef.current.style.filter =
          `blur(${(burst * 7).toFixed(1)}px) brightness(${heatFlicker.toFixed(3)}) ` +
          `drop-shadow(0 30px 60px rgba(0,0,0,${(0.45 + anticipation * 0.25).toFixed(2)})) ` +
          `drop-shadow(0 0 ${(anticipation * 42).toFixed(0)}px rgba(224,165,46,${(anticipation * 0.75).toFixed(2)}))`;
        calcRef.current.style.visibility = state === 'playing' ? 'visible' : 'hidden';
      }
      if (captionRef.current) {
        captionRef.current.style.opacity = String(clamp01((p - 0.04) / 0.06) * (1 - clamp01((p - 0.8) / 0.06)));
        const dots = '.'.repeat(1 + (Math.floor(now / 180) % 3));
        captionRef.current.textContent = burst > 0
          ? 'The gap is…'
          : anticipation > 0.35
            ? `Overloading${dots}`
            : `Measuring the gap${dots}`;
      }
      if (ambientRef.current) {
        ambientRef.current.style.opacity = String(veilIn * (1 - burstEase));
      }
      if (flashRef.current) {
        flashRef.current.style.opacity = String(Math.sin(burst * Math.PI) * 0.5);
      }
      if (ringRef.current) {
        const ringScale = 0.25 + burstEase * 2.6;
        ringRef.current.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
        ringRef.current.style.opacity = String(burst > 0 ? Math.pow(1 - burst, 2) * 0.75 : 0);
      }
      const radiusScale = Math.min(1, window.innerWidth / 1100);
      particleRefs.current.forEach((el, i) => {
        if (!el) return;
        const pt = PARTICLES[i];
        const t = easeOutCubic(clamp01((burst - pt.delay) / (1 - pt.delay)));
        const drop = t * t * 90; // slight gravity arc
        el.style.transform =
          `translate(-50%, -50%) translate(${(pt.x * radiusScale * t).toFixed(1)}px, ${(pt.y * radiusScale * t + drop).toFixed(1)}px) ` +
          `rotate(${(pt.spin * t).toFixed(1)}deg) scale(${(0.5 + t * 0.7).toFixed(2)})`;
        el.style.opacity = String(burst <= 0 ? 0 : clamp01(t * 4) * (1 - clamp01((burst - 0.48) / 0.34)));
      });

      /* ----- calculator display + keys ----- */
      // Figures cycle twice through the four sourced stats, faster
      // and faster (accelerating slot rate) as it overloads.
      const slotFloat = Math.pow(calcPhase, 1.35) * SEGMENTS.length * 2;
      const segIndex = Math.floor(slotFloat) % SEGMENTS.length;
      const segT = clamp01(slotFloat - Math.floor(slotFloat));
      const seg = SEGMENTS[segIndex];
      const overloadLabel =
        anticipation > 0.65 && Math.floor(now / 90) % 3 === 0
          ? '⚠ Overload'
          : seg.label;
      if (labelRef.current && overloadLabel !== lastLabel) {
        labelRef.current.textContent = overloadLabel;
        if (formulaRef.current) {
          formulaRef.current.textContent =
            overloadLabel === seg.label ? seg.formula : 'too many signals…';
        }
        lastLabel = overloadLabel;
      }
      if (valueRef.current) {
        if (anticipation > 0.72) {
          valueRef.current.textContent =
            Math.floor(now / 80) % 2 === 0 ? '= ?' : 'ERROR';
        } else {
          const jitter = anticipation > 0 ? Math.sin(now / 23) * anticipation * 2.5 : 0;
          const counted = Math.max(
            0,
            lerp(seg.from, seg.to, easeInOut(segT)) + jitter,
          );
          valueRef.current.textContent =
            `${seg.prefix}${counted.toFixed(seg.decimals)}${seg.suffix}`;
        }
        // Display flickers as the heat builds.
        valueRef.current.style.opacity = String(
          anticipation > 0.3 && Math.floor(now / 47) % 5 === 0 ? 0.45 : 1,
        );
      }
      if (barRef.current) {
        barRef.current.style.transform =
          `scaleX(${Math.min(1, calcPhase * 1.04 + anticipation * 0.04).toFixed(3)})`;
        barRef.current.style.filter =
          `brightness(${(1 + anticipation * 0.7).toFixed(2)})`;
      }
      // Keys flash ever faster; extra keys join in during overload.
      const keyInterval = lerp(170, 42, Math.max(calcPhase, anticipation));
      const keyStep = burst > 0 || p < 0.05 ? -1 : Math.floor(now / keyInterval);
      if (keyStep !== lastKeyStep) {
        const active = new Set<number>();
        if (keyStep >= 0) {
          active.add(keyStep % KEYS.length);
          if (calcPhase > 0.5) active.add((keyStep * 7 + 3) % KEYS.length);
          if (anticipation > 0.25) active.add((keyStep * 11 + 5) % KEYS.length);
          if (anticipation > 0.7) active.add(KEYS.length - 1); // "=" held down
        }
        keyRefs.current.forEach((el, i) => {
          el?.classList.toggle('is-pressed', active.has(i));
        });
        lastKeyStep = keyStep;
      }

      /* ----- bridge reconstruction (capped: never finished) ----- */
      pieceRefs.current.forEach((el) => {
        if (!el) return;
        const from = Number(el.dataset.from ?? 0);
        const span = Number(el.dataset.span ?? 0.2);
        const dx = Number(el.dataset.dx ?? 0);
        const dy = Number(el.dataset.dy ?? 0);
        const rot = Number(el.dataset.rot ?? 0);
        const cx = Number(el.dataset.cx ?? 720);
        const cy = Number(el.dataset.cy ?? 560);
        const base = Number(el.dataset.opacity ?? 1);
        const fade = el.dataset.fade ?? 'in'; // in | out | inout | none
        const t = easeInOut(clamp01((q - from) / span));
        el.setAttribute(
          'transform',
          `translate(${(dx * (1 - t)).toFixed(1)} ${(dy * (1 - t)).toFixed(1)}) ` +
            `rotate(${(rot * (1 - t)).toFixed(2)} ${cx} ${cy})`,
        );
        let opacity = base;
        if (fade === 'in') opacity = base * clamp01(t * 1.6);
        if (fade === 'out') opacity = base * (1 - t);
        if (fade === 'heal') opacity = base * (1 - t * 0.64);
        if (fade === 'inout') opacity = base * clamp01(t * 2.2) * (1 - clamp01((q - 0.78) / 0.18));
        el.setAttribute('opacity', opacity.toFixed(3));
      });
      // The crane lowers the final segment towards the break — and
      // stops short. It never lands; the bridge stays broken there.
      if (craneLoadRef.current) {
        const t = easeInOut(clamp01((q - 0.3) / 0.62));
        const dy = lerp(196, 122, t);
        const sway = Math.sin(now / 1400) * 1.6;
        cableRef.current?.setAttribute('y2', String(452 + dy));
        craneLoadRef.current.setAttribute(
          'transform',
          `translate(0 ${dy.toFixed(1)}) rotate(${(-13 + t * 4.5 + sway).toFixed(2)} 840 470)`,
        );
      }
      // The guy walks out along the rebuilt deck and stops at the
      // remaining break, looking across what is still missing.
      if (guyRef.current) {
        const t = easeInOut(clamp01((q - 0.38) / 0.58));
        const x = lerp(508, 748, t);
        const bob = Math.sin(t * Math.PI * 9) * 2.4 * (t > 0 && t < 1 ? 1 : 0);
        guyRef.current.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${(552 + bob).toFixed(1)}) scale(0.42)`,
        );
      }
      section.dataset.calcP = p.toFixed(3);
      section.dataset.rebuild = (q * 0.82).toFixed(3); // caps at 0.82 — still broken

      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '240px' },
    );
    intersection.observe(section);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(finishTimer);
      intersection.disconnect();
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
      section.classList.remove('is-armed');
    };
  }, []);

  return (
    <section ref={sectionRef} className="section section-signals" id="signals">
      {/* Reconstructing bridge background (sticky, behind the stats). */}
      <div className="signals-bridge-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
          <defs>
            <linearGradient id="rebuild-deck" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#26543f" />
              <stop offset="1" stopColor="#122f22" />
            </linearGradient>
            <linearGradient id="rebuild-new" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#37825c" />
              <stop offset="1" stopColor="#1a4a36" />
            </linearGradient>
            <radialGradient id="rebuild-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#e0a52e" stopOpacity="0.34" />
              <stop offset="1" stopColor="#e0a52e" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="1080" cy="470" r="330" fill="url(#rebuild-glow)" />
          {/* Distant city silhouettes under the bridge. */}
          <path
            d="M0 900 L0 790 L90 790 L90 740 L150 740 L150 806 L240 806 L240 724 L320 724 L320 820 L430 820 L430 758 L520 758 L520 900 Z M920 900 L920 772 L1010 772 L1010 716 L1090 716 L1090 798 L1180 798 L1180 738 L1270 738 L1270 814 L1360 814 L1360 762 L1440 762 L1440 900 Z"
            fill="#081b13"
            opacity="0.75"
          />

          {/* Existing broken halves (same bridge as the gap section). */}
          <g>
            <path
              d="M-20 560 L528 560 L558 582 L530 600 L566 622 L526 644 L540 668 C400 700 180 698 40 664 L-20 646 Z"
              fill="url(#rebuild-deck)"
            />
            <path
              d="M1460 560 L912 560 L884 584 L914 602 L878 626 L916 646 L902 670 C1044 700 1262 696 1402 664 L1460 646 Z"
              fill="url(#rebuild-deck)"
            />
            <path d="M-20 560 L528 560 M912 560 L1460 560" stroke="#18b95a" strokeWidth="6" opacity="0.65" />
            <path d="M-20 528 L512 528 M928 528 L1460 528" stroke="#2a6a4c" strokeWidth="5" strokeLinecap="round" />
            {Array.from({ length: 9 }, (_, i) => 36 + i * 56).map((x) => (
              <path key={`rl${x}`} d={`M${x} 528 L${x} 560`} stroke="#2a6a4c" strokeWidth="5" />
            ))}
            {Array.from({ length: 9 }, (_, i) => 956 + i * 56).map((x) => (
              <path key={`rr${x}`} d={`M${x} 528 L${x} 560`} stroke="#2a6a4c" strokeWidth="5" />
            ))}
            {/* Pillars of the original bridge. */}
            <path d="M150 664 L206 664 L218 900 L138 900 Z" fill="#0c271c" />
            <path d="M1236 664 L1292 664 L1304 900 L1224 900 Z" fill="#0c271c" />
            {/* Arch stubs reaching towards the break. */}
            <path d="M60 664 C260 760 420 742 540 668" fill="none" stroke="#1d4c39" strokeWidth="20" strokeLinecap="round" />
            <path d="M1380 664 C1180 760 1020 742 904 670" fill="none" stroke="#1d4c39" strokeWidth="20" strokeLinecap="round" />
          </g>

          {/* Cracks that slowly heal as the rebuild progresses. */}
          <g className="rebuild-piece" data-from="0.1" data-span="0.7" data-fade="heal" data-opacity="0.5">
            <path d="M528 584 L452 612 L480 640 M912 586 L990 614 L962 642" fill="none" stroke="#f6f2e7" strokeWidth="3" />
          </g>

          {/* Scaffolding: rises early, struck late on the finished side,
              left standing by the part that is still broken. */}
          <g className="rebuild-piece" data-from="0.02" data-span="0.16" data-dy="120" data-fade="inout" data-opacity="0.55" stroke="#b98a2c" strokeWidth="4">
            <path d="M584 900 L584 600 M668 900 L668 600 M584 700 L668 700 M584 800 L668 800 M584 600 L668 700 M668 700 L584 800" fill="none" opacity="0.55" />
          </g>
          <g className="rebuild-piece" data-from="0.1" data-span="0.18" data-dy="120" data-fade="in" data-opacity="0.6" stroke="#b98a2c" strokeWidth="4">
            <path d="M796 900 L796 606 M872 900 L872 606 M796 706 L872 706 M796 806 L872 806 M796 606 L872 706 M872 706 L796 806" fill="none" opacity="0.55" />
          </g>

          {/* New support pillar rising under the rebuilt span. */}
          <g className="rebuild-piece" data-from="0.22" data-span="0.34" data-dy="300" data-fade="in" data-opacity="1">
            <path d="M636 640 L692 640 L704 900 L624 900 Z" fill="#123528" />
            <path d="M624 640 L704 640" stroke="#e0a52e" strokeWidth="5" opacity="0.7" />
          </g>

          {/* Arch pieces swinging into place under the new deck. */}
          <g className="rebuild-piece" data-from="0.16" data-span="0.3" data-dy="150" data-rot="-9" data-cx="620" data-cy="700" data-fade="in" data-opacity="1">
            <path d="M540 668 C600 716 660 724 716 700" fill="none" stroke="#2a6a4c" strokeWidth="18" strokeLinecap="round" />
          </g>
          <g className="rebuild-piece" data-from="0.36" data-span="0.3" data-dy="150" data-rot="9" data-cx="820" data-cy="700" data-fade="in" data-opacity="1">
            <path d="M716 700 C762 720 806 712 852 684" fill="none" stroke="#2a6a4c" strokeWidth="18" strokeLinecap="round" />
          </g>

          {/* Deck segments installed one by one from the left bank. */}
          <g className="rebuild-piece" data-from="0.08" data-span="0.24" data-dy="190" data-rot="-7" data-cx="572" data-cy="600" data-fade="in" data-opacity="1">
            <path d="M528 560 L618 560 L618 646 C588 656 556 654 540 646 L556 622 L530 600 L558 582 Z" fill="url(#rebuild-new)" />
            <path d="M528 560 L618 560" stroke="#e0a52e" strokeWidth="6" />
          </g>
          <g className="rebuild-piece" data-from="0.3" data-span="0.24" data-dy="200" data-rot="6" data-cx="662" data-cy="600" data-fade="in" data-opacity="1">
            <path d="M618 560 L708 560 L708 650 C678 660 646 658 618 646 Z" fill="url(#rebuild-new)" />
            <path d="M618 560 L708 560" stroke="#e0a52e" strokeWidth="6" />
          </g>
          <g className="rebuild-piece" data-from="0.52" data-span="0.24" data-dy="210" data-rot="-6" data-cx="752" data-cy="600" data-fade="in" data-opacity="1">
            <path d="M708 560 L798 560 L812 584 L788 604 L818 626 L800 648 C768 658 736 656 708 650 Z" fill="url(#rebuild-new)" />
            <path d="M708 560 L798 560" stroke="#e0a52e" strokeWidth="6" />
          </g>

          {/* Railing rebuilt over the installed segments — and stopping
              at the remaining break. */}
          <g className="rebuild-piece" data-from="0.58" data-span="0.3" data-fade="in" data-opacity="1">
            <path d="M528 528 L798 528" stroke="#3f8a63" strokeWidth="5" strokeLinecap="round" />
            {[556, 612, 668, 724, 780].map((x) => (
              <path key={`nr${x}`} d={`M${x} 528 L${x} 560`} stroke="#3f8a63" strokeWidth="5" />
            ))}
            {/* Snapped rail stub jutting over the still-broken part. */}
            <path d="M798 528 L838 540" stroke="#3f8a63" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Deck lights switching on along the rebuilt span; the two
              nearest the break stay dark. */}
          <g className="rebuild-piece" data-from="0.55" data-span="0.35" data-fade="in" data-opacity="1">
            {[120, 260, 400, 572, 662, 752].map((x) => (
              <circle key={`lamp${x}`} cx={x} cy="548" r="6" fill="#e0a52e" opacity="0.9" />
            ))}
            {[1040, 1180, 1320].map((x) => (
              <circle key={`lamp${x}`} cx={x} cy="548" r="6" fill="#e0a52e" opacity="0.55" />
            ))}
            <circle cx="852" cy="548" r="6" fill="#f6f2e7" opacity="0.14" />
            <circle cx="940" cy="548" r="6" fill="#f6f2e7" opacity="0.14" />
          </g>

          {/* Crane on the right bank, lowering the final segment. */}
          <g className="rebuild-piece" data-from="0.04" data-span="0.18" data-dy="90" data-fade="in" data-opacity="0.72">
            <path d="M1216 560 L1216 330 M1252 560 L1252 330 M1216 470 L1252 420 M1252 470 L1216 420 M1216 392 L1252 352" stroke="#a87c22" strokeWidth="5" fill="none" />
            <path d="M840 318 L1330 318" stroke="#a87c22" strokeWidth="5" strokeLinecap="round" />
            <path d="M1234 318 L840 318 M1234 286 L1330 318 M1234 286 L960 318" stroke="#a87c22" strokeWidth="3.5" fill="none" opacity="0.8" />
            <path d="M1206 560 L1262 560 L1252 528 L1216 528 Z" fill="#8a6214" />
          </g>
          {/* The final segment, dangling from the crane — it never lands,
              so a portion of the bridge is still broken at page end. */}
          <line ref={cableRef} x1="840" y1="318" x2="840" y2="648" stroke="#b98a2c" strokeWidth="3.5" />
          <g ref={craneLoadRef} transform="translate(0 196) rotate(-13 840 470)">
            <path d="M840 452 L806 500 M840 452 L876 500" stroke="#b98a2c" strokeWidth="3.5" />
            <path d="M798 500 L884 500 L912 522 L888 542 L916 562 L900 584 C866 594 828 592 806 584 L824 562 L800 542 L826 522 Z" fill="url(#rebuild-new)" opacity="0.96" />
            <path d="M798 500 L884 500" stroke="#e0a52e" strokeWidth="6" />
            <path d="M812 468 L812 500 M842 468 L842 500 M872 468 L872 500 M798 468 L884 468" stroke="#3f8a63" strokeWidth="4" fill="none" />
          </g>

          {/* Debris in the void, gradually cleared away. */}
          <g className="rebuild-piece" data-from="0.05" data-span="0.8" data-dy="-140" data-fade="out" data-opacity="0.8">
            <path d="M640 700 L676 688 L684 716 L652 728 Z" fill="#1d4c39" />
            <path d="M760 756 L792 746 L798 772 L770 782 Z" fill="#1d4c39" />
            <circle cx="706" cy="812" r="8" fill="#1d4c39" />
            <circle cx="828" cy="706" r="6" fill="#1d4c39" />
          </g>

          {/* The guy walks out onto the rebuilt deck and stops at the
              remaining break. */}
          <g ref={guyRef} transform="translate(508 552) scale(0.42)">
            <path d="M-30 -118 C-48 -122 -60 -110 -62 -92 C-64 -72 -60 -52 -50 -46 C-40 -40 -28 -42 -23 -52 L-19 -104 C-20 -112 -24 -116 -30 -118 Z" fill="#17100b" />
            <path d="M-14 -52 L-34 8 L-20 14 L-2 -34 Z" fill="#241811" />
            <path d="M-36 8 L-18 14 L-14 28 L-38 24 Z" fill="#120c07" />
            <path d="M-20 -126 C-6 -136 14 -134 22 -120 C28 -108 26 -76 18 -52 C12 -38 -2 -34 -12 -42 C-22 -50 -25 -82 -24 -104 C-23 -116 -23 -122 -20 -126 Z" fill="#c9b995" />
            <path d="M4 -52 L16 2 L30 0 L18 -44 Z" fill="#3a2a1c" />
            <path d="M14 0 L34 -2 L40 12 L16 14 Z" fill="#17100b" />
            <path d="M16 -118 C30 -98 38 -76 38 -54 L50 -52 C48 -80 38 -104 24 -124 Z" fill="#a3937a" />
            <circle cx="44" cy="-50" r="7.5" fill="#5d3a24" />
            <path d="M-2 -128 C-11 -136 -14 -150 -9 -162 C-4 -172 8 -176 17 -169 C25 -163 26 -151 21 -142 L26 -135 C28 -132 26 -129 22 -129 L19 -129 C17 -122 10 -118 3 -120 C0 -121 -1 -124 -2 -128 Z" fill="#5d3a24" />
            <path d="M-11 -156 C-12 -170 -3 -179 9 -178 C19 -177 26 -169 25 -159 C19 -166 10 -169 1 -165 C-6 -162 -9 -158 -11 -156 Z" fill="#21150e" />
            <path d="M22 -120 C28 -106 26 -76 18 -52" fill="none" stroke="#e0a52e" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      </div>

      {/* Calculator transition overlay (fixed, above the stats;
          shown only during the 2s sequence). */}
      <div ref={overlayRef} className="calc-overlay" aria-hidden="true">
        <div ref={ambientRef} className="calc-ambient">
          <span style={{ left: '7%', top: '18%' }}>42.6%</span>
          <span style={{ right: '8%', top: '24%' }}>68%</span>
          <span style={{ left: '11%', bottom: '16%' }}>~75%</span>
          <span style={{ right: '12%', bottom: '20%' }}>21%</span>
          <span style={{ left: '42%', top: '9%' }}>9%</span>
        </div>
        <div ref={veilRef} className="calc-veil" />
        <div ref={flashRef} className="calc-flash" />
        <div ref={ringRef} className="calc-ring" />
        <div className="calc-particles">
          {PARTICLES.map((pt, i) => (
            <span
              key={i}
              ref={(el) => {
                particleRefs.current[i] = el;
              }}
              className="calc-particle"
              style={{ color: pt.color, fontSize: pt.size }}
            >
              {pt.symbol}
            </span>
          ))}
        </div>
        <div className="calc-stage">
          <div ref={calcRef} className="calculator">
            <div className="calculator-top">
              <span className="calculator-brand">
                <i /> CareerStarts
              </span>
              <span className="calculator-solar" />
            </div>
            <div className="calculator-display">
              <span ref={labelRef} className="calculator-label">Employability</span>
              <span ref={valueRef} className="calculator-value">0.0%</span>
              <span ref={formulaRef} className="calculator-formula">
                graduates rated employable
              </span>
              <span className="calculator-progress">
                <span ref={barRef} />
              </span>
            </div>
            <div className="calculator-keys">
              {KEYS.map((key, i) => (
                <span
                  key={`${key}-${i}`}
                  ref={(el) => {
                    keyRefs.current[i] = el;
                  }}
                  className={`calculator-key${key === '=' ? ' calculator-key-equals' : ''}${
                    '÷×−+%'.includes(key) ? ' calculator-key-op' : ''
                  }`}
                >
                  {key}
                </span>
              ))}
            </div>
          </div>
          <p ref={captionRef} className="calc-caption">Measuring the gap…</p>
        </div>
      </div>

      {children}
    </section>
  );
}
