'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function MotionShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.88 });
    lenis.on('scroll', ScrollTrigger.update);
    let raf = 0;
    const tick = (time: number) => { lenis.raf(time * 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.section-kicker, .problem-heading h2, .approach-head h2, .layers-heading h2, .audience-section > h2, .integrity-copy h2, .passport-layout h2, .model-copy h2, .stage-layout h2').forEach((node) => {
        gsap.fromTo(node, { y: 55, opacity: 0, clipPath: 'inset(0 0 18% 0)' }, { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'power3.out', scrollTrigger: { trigger: node, start: 'top 82%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('.gap-grid article, .metric, .journey-step, .layer-row, .audience-card, .model-streams article').forEach((node, i) => {
        gsap.fromTo(node, { y: 42, opacity: 0 }, { y: 0, opacity: 1, duration: .72, delay: (i % 4) * .045, ease: 'power2.out', scrollTrigger: { trigger: node, start: 'top 88%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('.evidence-section, .ecosystem-section, .integrity-section, .final-cta').forEach((node) => {
        gsap.fromTo(node, { backgroundPosition: '50% 15%' }, { backgroundPosition: '50% 85%', ease: 'none', scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    const timer = window.setTimeout(refresh, 500);
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); window.removeEventListener('load', refresh); ctx.revert(); lenis.destroy(); };
  }, []);
  return <>{children}</>;
}
