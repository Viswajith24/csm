'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Menu, X, ArrowUpRight } from 'lucide-react';
const links = [{label:'The gap',href:'#why'},{label:'Our solution',href:'#solution'},{label:'Ecosystem',href:'#ecosystem'},{label:'For you',href:'#audiences'},{label:'Trust',href:'#trust-layer'}];
export default function SiteHeader() {
 const [open,setOpen]=useState(false);
 return <header className="site-header"><a href="#top" className="brand" aria-label="CareerStarts home"><Image src="/assets/careerstarts-logo.webp" alt="CareerStarts" width={240} height={80} priority /></a>
 <nav className={open?'nav nav-open':'nav'} aria-label="Main navigation">{links.map(l=><a key={l.href} href={l.href} onClick={()=>setOpen(false)}>{l.label}</a>)}<a className="nav-mobile-cta" href="#ecosystem">Let&apos;s connect <ArrowUpRight size={15}/></a></nav>
 <div className="header-actions"><a className="header-cta" href="#ecosystem">Let&apos;s connect <ArrowUpRight size={15}/></a><button className="menu-toggle" aria-label={open?'Close menu':'Open menu'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
 </header>
}
