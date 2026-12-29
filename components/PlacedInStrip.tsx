'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// "Our Achievers Are Placed In" auto-scrolling placement-logo strip.
// Shared across About, Courses, Results and Job Updates pages.
const COMPANIES = [
  { name: 'ONGC', logo: '/placements/ongc.png' },
  { name: 'ISRO', logo: '/placements/isro.png' },
  { name: 'NTPC', logo: '/placements/ntpc.png' },
  { name: 'BARC', logo: '/placements/barc.png' },
  { name: 'DRDO', logo: '/placements/drdo.png' },
  { name: 'L&T', logo: '/placements/lt.png' },
  { name: 'BHEL', logo: '/placements/bhel.png' },
  { name: 'SAIL', logo: '/placements/sail.png' },
  { name: 'GAIL', logo: '/placements/gail.png' },
  { name: 'IOCL', logo: '/placements/iocl.png' },
  { name: 'HPCL', logo: '/placements/hpcl.png' },
  { name: 'BPCL', logo: '/placements/bpcl.png' },
  { name: 'Coal India', logo: '/placements/cil.png' },
  { name: 'BEL', logo: '/placements/bel.png' },
  { name: 'BDL', logo: '/placements/bdl.png' },
  { name: 'NHPC', logo: '/placements/nhpc.png' },
  { name: 'NPCIL', logo: '/placements/npcil.png' },
  { name: 'Oil India', logo: '/placements/oil.png' },
  { name: 'RITES', logo: '/placements/rites.png' },
  { name: 'AAI', logo: '/placements/aai.png' },
  { name: 'NHAI', logo: '/placements/nhai.png' },
  { name: 'Indian Railways', logo: '/placements/railways.png' },
];

const PlacedInStrip: React.FC = () => {
  const logoRef = useRef<HTMLDivElement>(null);
  const logoPaused = useRef(false);
  const logoResume = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = logoRef.current;
    if (!el) return;
    let raf = 0;
    const step = () => {
      if (el && !logoPaused.current) {
        el.scrollLeft += 0.5;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) el.scrollLeft -= half;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scrollLogos = (dir: 'left' | 'right') => {
    const el = logoRef.current;
    if (!el) return;
    logoPaused.current = true;
    const half = el.scrollWidth / 2;
    const amount = 300;
    if (dir === 'left' && el.scrollLeft < amount && half > 0) el.scrollLeft += half;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    if (logoResume.current) clearTimeout(logoResume.current);
    logoResume.current = setTimeout(() => { logoPaused.current = false; }, 1600);
  };

  return (
    <div className="py-12 bg-[#0f1115] border-y border-white/5 relative overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-8 md:px-10 lg:px-12 mb-8">
        <div className="flex items-center gap-4">
          <div className="h-px bg-white/10 flex-grow" />
          <span className="text-sm md:text-xl font-black text-gameGold uppercase tracking-[0.25em] md:tracking-[0.3em] whitespace-nowrap drop-shadow-[0_0_10px_rgba(242,197,55,0.3)]">Our Achievers Are Placed In</span>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" aria-label="Scroll logos left" onClick={() => scrollLogos('left')} className="w-8 h-8 rounded-full border border-white/20 bg-white/5 text-white flex items-center justify-center hover:bg-gameGold hover:text-black hover:border-gameGold transition-all cursor-pointer">
              <ChevronLeft size={16} />
            </button>
            <button type="button" aria-label="Scroll logos right" onClick={() => scrollLogos('right')} className="w-8 h-8 rounded-full border border-white/20 bg-white/5 text-white flex items-center justify-center hover:bg-gameGold hover:text-black hover:border-gameGold transition-all cursor-pointer">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="h-px bg-white/10 flex-grow" />
        </div>
      </div>
      <div
        ref={logoRef}
        className="flex overflow-x-auto no-scrollbar group"
        onMouseEnter={() => { logoPaused.current = true; }}
        onMouseLeave={() => { logoPaused.current = false; }}
      >
        <div className="flex items-center gap-2 md:gap-3 whitespace-nowrap px-8">
          {[...Array(2)].map((_, i) => (
            <React.Fragment key={i}>
              {COMPANIES.map((company, idx) => (
                <div key={`${company.name}-${idx}`} className="relative w-32 md:w-[11.5rem] h-28 md:h-32 shrink-0 flex items-center justify-center px-2 transition-all duration-300 hover:-translate-y-1">
                  <Image src={company.logo} alt={company.name} fill className="object-contain" referrerPolicy="no-referrer" />
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-[#0f1115] to-transparent z-10 pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-[#0f1115] to-transparent z-10 pointer-events-none" />
    </div>
  );
};

export default PlacedInStrip;
