'use client';

import { useEffect, useRef } from 'react';

/**
 * Low-opacity background for the gap section: the bridge is broken in
 * the middle and the same young man from the hero (light shirt, dark
 * trousers, backpack) is falling through the break. Scrolling through
 * the section carries him further down with a slow tumble; scrolling
 * back up raises him again. Transform-only, paused off-screen, and
 * static under prefers-reduced-motion. Purely decorative.
 */
export default function GapFallingBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const guyRef = useRef<SVGGElement>(null);
  const debrisRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const section = root?.parentElement;
    if (!root || !section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visible = true;
    let current = reduced ? 0.55 : 0;

    const targetProgress = () => {
      if (reduced) return 0.55;
      const rect = section.getBoundingClientRect();
      const start = window.innerHeight * 0.78;
      const travel = Math.max(1, rect.height + window.innerHeight * 0.45);
      return Math.min(1, Math.max(0, (start - rect.top) / travel));
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible && !reduced) return;
      const target = targetProgress();
      current += (target - current) * 0.09;
      if (Math.abs(target - current) < 0.0005) current = target;

      const fall = Math.pow(current, 1.18);
      const sectionH = section.clientHeight;
      const y = 235 + fall * Math.max(720, sectionH * 1.02);
      const x = 720 + Math.sin(current * Math.PI * 1.4) * 26;
      const rotate = -8 + current * 52;
      guyRef.current?.setAttribute(
        'transform',
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotate.toFixed(2)}) scale(0.58)`,
      );
      debrisRef.current?.setAttribute(
        'transform',
        `translate(0 ${(fall * 210).toFixed(1)}) rotate(${(current * 14).toFixed(2)} 720 260)`,
      );
      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '160px' },
    );
    intersection.observe(section);

    return () => {
      cancelAnimationFrame(raf);
      intersection.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className="gap-falling-bg" aria-hidden="true">
      <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMin slice">
        <defs>
          <linearGradient id="gap-bridge-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#31584a" />
            <stop offset="1" stopColor="#102a20" />
          </linearGradient>
          <linearGradient id="gap-shirt-grad" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="#8d7a5e" />
            <stop offset="0.55" stopColor="#c9b995" />
            <stop offset="1" stopColor="#a3937a" />
          </linearGradient>
        </defs>

        {/* Broken bridge: two halves, jagged snapped edges, void between. */}
        <g className="gap-bridge">
          <path
            d="M-20 176 L612 176 L646 198 L616 216 L656 240 L612 262 L628 286 C470 316 220 314 60 282 L-20 264 Z"
            fill="url(#gap-bridge-grad)"
          />
          <path
            d="M1460 176 L828 176 L794 200 L826 220 L786 244 L830 264 L814 288 C972 318 1222 314 1382 282 L1460 264 Z"
            fill="url(#gap-bridge-grad)"
          />
          {/* Deck + railing lines running into the break. */}
          <path d="M-20 176 L612 176 M828 176 L1460 176" stroke="#0b8d43" strokeWidth="7" />
          <path
            d="M-20 146 L596 146 M844 146 L1460 146"
            stroke="#31584a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {Array.from({ length: 11 }, (_, i) => 40 + i * 56).map((x) => (
            <path key={`l${x}`} d={`M${x} 146 L${x} 176`} stroke="#31584a" strokeWidth="5" />
          ))}
          {Array.from({ length: 11 }, (_, i) => 872 + i * 56).map((x) => (
            <path key={`r${x}`} d={`M${x} 146 L${x} 176`} stroke="#31584a" strokeWidth="5" />
          ))}
          {/* Snapped cables dangling from the break. */}
          <path d="M612 176 C640 214 636 248 612 282" fill="none" stroke="#31584a" strokeWidth="4" strokeLinecap="round" />
          <path d="M828 176 C800 216 806 252 832 286" fill="none" stroke="#31584a" strokeWidth="4" strokeLinecap="round" />
          {/* Crack lines radiating from the snapped edges. */}
          <path d="M612 200 L540 226 L566 252 M828 202 L902 228 L876 254" fill="none" stroke="#f6f2e7" strokeWidth="3" opacity="0.55" />
        </g>

        {/* Falling debris around the break. */}
        <g ref={debrisRef} className="gap-debris">
          <path d="M654 238 L686 226 L694 252 L666 264 Z" fill="#31584a" />
          <path d="M758 268 L788 258 L794 282 L768 292 Z" fill="#31584a" />
          <path d="M696 322 L716 314 L722 334 L704 342 Z" fill="#31584a" />
          <circle cx="640" cy="300" r="7" fill="#31584a" />
          <circle cx="806" cy="332" r="6" fill="#31584a" />
          <circle cx="724" cy="392" r="5" fill="#31584a" />
        </g>

        {/* Motion lines trailing the fall. */}
        <g className="gap-motion-lines" stroke="#31584a" strokeWidth="4" strokeLinecap="round">
          <path d="M646 210 L646 300" />
          <path d="M796 196 L796 306" />
          <path d="M688 168 L688 238" />
          <path d="M758 160 L758 232" />
        </g>

        {/* The guy, tumbling through the gap: light shirt, dark
            trousers, dark backpack, arms thrown up, legs kicking. */}
        <g ref={guyRef} transform="translate(720 235) rotate(-8) scale(0.58)">
          {/* Backpack, slipping off one shoulder as he falls. */}
          <path
            d="M-34 -34 C-52 -38 -66 -26 -68 -6 C-70 14 -66 34 -54 42 C-44 48 -30 46 -24 36 L-20 -22 C-22 -30 -27 -33 -34 -34 Z"
            fill="#241811"
            transform="rotate(-14 -44 4)"
          />
          {/* Far arm thrown up. */}
          <path d="M-8 -30 C-30 -52 -44 -74 -48 -98 L-34 -104 C-26 -82 -14 -64 4 -48 Z" fill="#8d7a5e" />
          <circle cx="-42" cy="-104" r="8" fill="#5d3a24" />
          {/* Far leg kicking back, knee bent. */}
          <path d="M-6 34 C-28 52 -42 74 -46 100 L-28 106 C-20 84 -8 66 10 52 Z" fill="#2e2118" />
          <path d="M-46 100 L-28 106 L-22 128 C-34 132 -48 126 -50 114 Z" fill="#2e2118" />
          <path d="M-52 122 L-20 128 L-14 140 L-54 138 Z" fill="#17100b" />
          {/* Torso: light shirt, arched as he tumbles. */}
          <path
            d="M-24 -42 C-8 -54 16 -52 26 -36 C34 -22 32 8 22 34 C14 50 -2 56 -14 48 C-26 40 -30 8 -28 -18 C-27 -30 -27 -38 -24 -42 Z"
            fill="url(#gap-shirt-grad)"
          />
          {/* Near leg trailing down, bent at the knee. */}
          <path d="M8 38 C22 58 28 82 26 108 L8 112 C4 88 -2 68 -14 52 Z" fill="#4d3a2a" />
          <path d="M8 110 L26 106 L44 128 C34 138 16 136 10 126 Z" fill="#4d3a2a" />
          <path d="M12 124 L46 126 L54 138 L16 142 Z" fill="#241811" />
          {/* Near arm reaching up for the bridge he lost. */}
          <path d="M18 -34 C38 -56 50 -80 52 -106 L66 -102 C62 -74 48 -50 30 -30 Z" fill="url(#gap-shirt-grad)" />
          <circle cx="60" cy="-106" r="8.5" fill="#5d3a24" />
          {/* Head: small adult profile in warm shadow, short dark hair. */}
          <path
            d="M-2 -46 C-12 -54 -16 -70 -10 -84 C-4 -96 10 -100 20 -92 C29 -85 30 -72 24 -62 L30 -54 C32 -51 30 -48 26 -48 L22 -48 C20 -40 12 -36 4 -38 C0 -39 -1 -42 -2 -46 Z"
            fill="#5d3a24"
          />
          <path
            d="M-12 -76 C-14 -92 -4 -102 10 -101 C22 -100 30 -91 29 -80 C22 -88 12 -91 2 -87 C-6 -84 -10 -79 -12 -76 Z"
            fill="#21150e"
          />
          {/* Golden rim light on the sun-facing edges. */}
          <path
            d="M26 -36 C34 -20 32 10 22 34 M52 -104 C50 -80 38 -56 20 -36"
            fill="none"
            stroke="#e0a52e"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
      </svg>
    </div>
  );
}
