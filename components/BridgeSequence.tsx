'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function BridgeSequence(){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{const el=root.current;if(!el||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const ctx=gsap.context(()=>{const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:'+=220%',scrub:1,pin:true,anticipatePin:1}});
 tl.fromTo('.bridge-word-a',{yPercent:120,opacity:0},{yPercent:0,opacity:1,duration:.35})
 .fromTo('.bridge-word-b',{yPercent:120,opacity:0},{yPercent:0,opacity:1,duration:.35},.55)
 .fromTo('.bridge-word-c',{yPercent:120,opacity:0},{yPercent:0,opacity:1,duration:.35},1.1)
 .to('.bridge-photo',{scale:1.09,duration:1.6,ease:'none'},0)
 .fromTo('.bridge-note',{y:25,opacity:0},{y:0,opacity:1,duration:.25},1.45)
 .fromTo('.bridge-progress',{scaleX:0},{scaleX:1,duration:1.7,ease:'none'},0)
 .fromTo('.bridge-foot span:first-child',{x:-34,opacity:0},{x:0,opacity:1,duration:.35},.15)
 .fromTo('.bridge-foot span:last-child',{x:34,opacity:0},{x:0,opacity:1,duration:.35},.15);
 },el);return()=>ctx.revert();},[]);
 return <section ref={root} className="bridge-scene" id="journey"><div className="bridge-photo"><Image src="/assets/bridge-campus-to-work.png" alt="A bridge connecting university life with the modern working world" fill priority sizes="100vw"/></div><div className="bridge-overlay"/><div className="bridge-meta"><span>01 / THE JOURNEY</span><span>CAREERSTARTS · LEARN. PRACTISE. GROW.</span></div><div className="bridge-words"><div className="bridge-window"><h2 className="bridge-word-a">WHERE YOU <i>BEGIN.</i></h2></div><div className="bridge-window"><h2 className="bridge-word-b">WHAT YOU CAN <i>DO.</i></h2></div><div className="bridge-window"><h2 className="bridge-word-c">WHERE YOU <i>GO.</i></h2></div><p className="bridge-note">A connected path from education to practical capability, and from capability to opportunity.</p></div><div className="bridge-foot"><span>EDUCATION</span><div className="bridge-progress"/><span>OPPORTUNITY</span></div></section>
}
