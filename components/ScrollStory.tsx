'use client';
import {useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function ScrollStory(){const root=useRef<HTMLElement>(null);
 useEffect(()=>{const el=root.current;if(!el||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const ctx=gsap.context(()=>{const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top top',end:'+=260%',scrub:1,pin:true,anticipatePin:1}});
 tl.fromTo('.kinetic-kicker',{y:25,opacity:0},{y:0,opacity:1,duration:.2})
 .fromTo('.kinetic-left',{xPercent:-35,opacity:.1},{xPercent:0,opacity:1,duration:.55},0)
 .fromTo('.kinetic-right',{xPercent:35,opacity:.1},{xPercent:0,opacity:1,duration:.55},.25)
 .fromTo('.kinetic-path',{scaleX:0},{scaleX:1,duration:.55},.6)
 .fromTo('.kinetic-sticker',{rotation:-22,scale:.5,opacity:0},{rotation:9,scale:1,opacity:1,duration:.35},.8)
 .to('.kinetic-left',{xPercent:-15,opacity:.45,duration:.4},1.25)
 .to('.kinetic-right',{xPercent:15,opacity:.45,duration:.4},1.25)
 .fromTo('.kinetic-final',{y:45,opacity:0},{y:0,opacity:1,duration:.3},1.8);
 },el);return()=>ctx.revert();},[]);
 return <section ref={root} className="kinetic-scene"><div className="kinetic-top"><span className="kinetic-kicker">02 / A DIFFERENT WAY TO MOVE FORWARD</span><span>SKILLS OVER SIGNALS</span></div><div className="kinetic-content"><p className="kinetic-small">THE OLD WAY LOOKS AT THE PAPER.</p><h2 className="kinetic-left">DON&apos;T JUST <em>LEARN.</em></h2><h2 className="kinetic-right">MAKE SKILLS <em className="kinetic-highlight">VISIBLE.</em></h2><div className="kinetic-path"><span>LEARN</span><i/><span>PRACTISE</span><i/><span>DEMONSTRATE</span><i/><span>CONNECT</span></div><div className="kinetic-sticker">SKILLS<br/>IN<br/>MOTION</div><p className="kinetic-final">A resume tells a story.<br/><strong>Evidence adds another dimension.</strong></p></div><div className="kinetic-bottom"><span>SCROLL TO CONNECT THE DOTS</span><span>↓</span></div></section>}
