
'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import PlacedInStrip from './PlacedInStrip';
import { motion } from 'framer-motion';
import {
  ArrowRight, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useAchievers } from '@/hooks/useAchievers';
import TestimonialsText from './TestimonialsText';

// Single source of truth interface based on the Rankers sheet
interface Ranker {
  id: string;
  name: string;          // Mapping: NAME
  designation: string;   // Mapping: Designation
  category: string;      // Mapping: Category (GATE, ESE, etc)
  description?: string;  // Mapping: Student Quote/Feedback
  image: string;         // Mapping: Marketing Image URL
  feedbackUrl?: string;  // Mapping: Feedback URL
  videoUrl?: string;     // Mapping: Podcast/Video URL
  organisation?: string; // For Reputed Jobs section
  branch?: string;       // For Reputed Jobs section
  selectionYear?: string; // For Reputed Jobs section
  college?: string;      // For custom student college/institution
}

// Optimized: Moved static data outside component to prevent re-creation on every render
const MOCK_RANKERS: Ranker[] = [
  {
    id: "1",
    name: "Anurag Tripathi",
    college: "IIT Roper",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student1.png"
  },
  {
    id: "2",
    name: "Jyoti Verma",
    college: "IIT Roorkee",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student2.png"
  },
  {
    id: "3",
    name: "Pankaj Kushwaha",
    college: "IIT ISM Dhanbaad",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student3.png"
  },
  {
    id: "4",
    name: "Tejas",
    college: "IIT Hyderabad",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student4.png"
  },
  {
    id: "5",
    name: "Kapil Sharma",
    college: "IIT Guwahati",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student5.png"
  },
  {
    id: "6",
    name: "Harshit Kumar Gupta",
    college: "IIT Delhi",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student6.webp"
  },
  {
    id: "7",
    name: "Nikhil",
    college: "IIT Guwahati",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student7.png"
  },
  {
    id: "8",
    name: "Rahul",
    organisation: "IIT Kharagpur",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student8.png"
  },
  {
    id: "9",
    name: "Sumit",
    college: "IIT Hyderabad",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2024",
    image: "/rankers/student9.png"
  },
  {
    id: "10",
    name: "Kamal Kishor Bharadwaj",
    college: "IIT Delhi",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student10.png"
  },
  {
    id: "11",
    name: "Pragya Sharma",
    college: "IISc Bengaluru",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student11.png"
  },
  {
    id: "12",
    name: "Ashish Ranjan",
    college: "IIT Patna",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student12.png"
  },
  {
    id: "13",
    name: "Manish Madhwal",
    college: "IIT Roorkee",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student13.png"
  },
  {
    id: "14",
    name: "Pranav Sharma",
    college: "IIT Delhi",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student14.png"
  },
  {
    id: "15",
    name: "Khusro Sheikh",
    college: "IIT Patna",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student15.png"
  },
  {
    id: "16",
    name: "Prem Narwade",
    college: "IIT Palakkad",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student16.png"
  },
  {
    id: "17",
    name: "Nagendra Pratap Chaudhary",
    college: "IIT Kharagpur",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student17.png"
  },
  {
    id: "18",
    name: "Sanaul Kazi",
    organisation: "RRB-JE Ranchi",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student18.webp"
  },
  {
    id: "19",
    name: "Amit",
    organisation: "RRB-JE Bombay",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student19.png"
  },
  {
    id: "20",
    name: "Saurabh Dubey",
    college: "IIT Bhubaneswar",
    designation: "GATE",
    category: "GATE",
    selectionYear: "2025",
    image: "/rankers/student20.png"
  },

];

const MOCK_JOB_RANKERS: Ranker[] = [
  {
    id: "j1",
    name: "Akshay Pillay",
    organisation: "Government of India",
    designation: "Sub Collector and Sub Divisional Magistrate",
    branch: "Mechanical Engineering",
    selectionYear: "2022",
    category: "UPSC/IAS",
    image: "/rankers/job-1.png"
  },
  {
    id: "j2",
    name: "Dr. Sahil Garg",
    organisation: "Ministry of Defence, Indian Navy",
    designation: "Assistant Professor Indian Navy (Group A Gazetted)",
    branch: "Mechanical Engineering",
    selectionYear: "2022",
    category: "MOD",
    image: "/rankers/job-2.webp"
  },
  {
    id: "j3",
    name: "Akash Jaiswal",
    organisation: "ISRO, Bengaluru",
    designation: "Scientist -SC",
    branch: "Production & Industrial Engineering",
    selectionYear: "2021",
    category: "ISRO",
    image: "/rankers/job-3.png"
  },
  {
    id: "j4",
    name: "Deepbhai Haresh Kumar Dave",
    organisation: "ISRO, NLC",
    designation: "Scientist/Engineer 'SC' Mechanical",
    branch: "Mechanical Engineering",
    selectionYear: "2023",
    category: "ISRO",
    image: "/rankers/job-4.png"
  },
  {
    id: "j5",
    name: "Dileep Kumar Chaudhary",
    organisation: "Bhabha Atomic Research Centre",
    designation: "Scientific Officer OCES",
    branch: "Mechanical Engineering",
    selectionYear: "2020",
    category: "BARC",
    image: "/rankers/job-5.png"
  },
  {
    id: "j6",
    name: "Govind Kumar",
    organisation: "Bharat Electronics Limited",
    designation: "Deputy Engineer",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "PSU",
    image: "/rankers/job-6.png"
  },
  {
    id: "j7",
    name: "Chirag Goyal",
    organisation: "Indian Oil Corporation Ltd (IOCL)",
    designation: "Aviation Officer",
    branch: "Mechanical Engineering",
    selectionYear: "2023",
    category: "PSU",
    image: "/rankers/job-7.png"
  },
  {
    id: "j8",
    name: "Anant Kumar Gautam",
    organisation: "IOCL",
    designation: "Executive officer",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "PSU",
    image: "/rankers/job-8.png"
  },
  {
    id: "j9",
    name: "Swati Mishra",
    organisation: "Hindustan Zinc Limited",
    designation: "Assistant Manager",
    branch: "Civil Engineering",
    selectionYear: "2020",
    category: "JOB",
    image: "/rankers/job-9.png"
  },
  {
    id: "j10",
    name: "Prashant Mishra",
    organisation: "GAIL (India) Limited",
    designation: "Senior Engineer",
    branch: "Mechanical Engineering",
    selectionYear: "2022",
    category: "PSU",
    image: "/rankers/job-10.png"
  },
  {
    id: "j11",
    name: "Suarabh Chaubey",
    organisation: "NALCO",
    designation: "Patent Examiner",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "PSU",
    image: "/rankers/job-11.png"
  },
  {
    id: "j12",
    name: "Rahul Singh Yadav",
    organisation: "NTPC",
    designation: "Engineer",
    branch: "Mechanical Engineering",
    selectionYear: "2022",
    category: "PSU",
    image: "/rankers/job-12.webp"
  },
  {
    id: "j13",
    name: "Kamna Pandey",
    organisation: "NTPC Limited",
    designation: "Engineer",
    branch: "Mechanical Engineering",
    selectionYear: "2021",
    category: "PSU",
    image: "/rankers/job-13.png"
  },
  {
    id: "j14",
    name: "Aasif Procha",
    organisation: "PSPCL",
    designation: "Assistant Engineer",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "JOB",
    image: "/rankers/job-14.png"
  },
  {
    id: "j15",
    name: "Pooja H",
    organisation: "Water Resources Department",
    designation: "Assistant Engineer",
    branch: "Civil Engineering",
    selectionYear: "2022",
    category: "ESE",
    image: "/rankers/job-15.webp"
  },
  {
    id: "j16",
    name: "Bhavya Malviya",
    organisation: "NTPC Kahalgaon",
    designation: "Assistant Executive Operations",
    branch: "Mechanical Engineering",
    selectionYear: "2019/2024",
    category: "PSU",
    image: "/rankers/job-16.png"
  },
  {
    id: "j17",
    name: "Rajat Rai",
    organisation: "ONGC",
    designation: "Asst. Exe. Engineer",
    branch: "Production Engineering",
    selectionYear: "2017",
    category: "PSU",
    image: "/rankers/job-17.png"
  },
  {
    id: "j18",
    name: "Garima",
    organisation: "Bharat Dynamics Limited",
    designation: "Executive Trainee",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "PSU",
    image: "/rankers/job-18.png"
  },
  {
    id: "j19",
    name: "Anjali",
    organisation: "NPCIL",
    designation: "Executive Trainee",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "BARC",
    image: "/rankers/job-19.png"
  },
  {
    id: "j20",
    name: "Sujoy Das",
    organisation: "IOCL",
    designation: "Executive Trainee | AIR 535 ME",
    branch: "Mechanical Engineering",
    selectionYear: "2024",
    category: "PSU",
    image: "/rankers/job-20.png"
  }
];

const RankerCard = React.memo(({ ranker }: { ranker: Ranker }) => (
  <div
    className="group relative flex flex-col bg-[#050505] rounded-[1.2rem] transition-all duration-500 overflow-hidden h-[285px] w-full border border-white/5 shadow-2xl hover:shadow-gameTeal/15 hover:border-white/10"
  >
    {/* Top Image Container - Expanded height to 74% to maximize student photo size and push info down */}
    <div className="relative h-[74%] w-full overflow-hidden bg-[#07090e]">
      <Image 
          src={ranker.image} 
          alt={ranker.name} 
          fill
          unoptimized
          className="object-cover transition-transform duration-1000 opacity-95 group-hover:scale-105" 
          referrerPolicy="no-referrer"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none"></div>
    </div>

    {/* Dedicated Bottom Info Block - Compact padding & aligned down at the bottom edge */}
    <div className="flex-grow pb-2.5 pt-1 px-3 bg-[#050505] flex flex-col justify-end relative z-10 font-sans text-[10px]">
      <div className="space-y-0.5 font-sans text-[10px] text-white">
        <p className="font-extrabold text-white leading-tight">
          <span className="text-gameGold">Name :</span> {ranker.name}
        </p>
        {ranker.college ? (
          <p className="font-extrabold text-white leading-tight">
            <span className="text-gameGold">College :</span> {ranker.college}
          </p>
        ) : (
          <p className="font-extrabold text-white leading-tight">
            <span className="text-gameGold">Selected in :</span> {ranker.organisation}
          </p>
        )}
        <p className="font-extrabold text-white leading-tight">
          <span className="text-gameGold">Selection year :</span> {ranker.selectionYear}
        </p>
      </div>
    </div>
  </div>
));

const JobRankerCard = React.memo(({ ranker }: { ranker: Ranker }) => (
  <div
    className="group relative flex flex-col bg-[#050505] rounded-[1.2rem] transition-all duration-500 overflow-hidden h-[285px] w-full border border-white/5 shadow-2xl hover:shadow-gameTeal/15 hover:border-white/10"
  >
    {/* Top Image Section - Expanded edge-to-edge cover to render the student photo fully and beautifully */}
    <div className="relative h-[72%] w-full overflow-hidden bg-[#07090e]">
      <Image 
          src={ranker.image} 
          alt={ranker.name} 
          fill
          unoptimized
          className="object-cover transition-transform duration-1000 opacity-95 group-hover:opacity-100 group-hover:scale-105" 
          referrerPolicy="no-referrer"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none"></div>
    </div>

    {/* Identity & Stats Section - Perfectly Aligned bottom panel closer to bottom */}
    <div className="flex-grow p-2.5 pt-1.5 bg-[#050505] flex flex-col text-left justify-end relative z-10 w-full">
      <div className="mb-0.5">
        <h3 className="text-[12px] font-black text-gameGold leading-tight transition-colors line-clamp-1">
          {ranker.name}
        </h3>
        <div className="flex items-center gap-1 mt-0.5">
          <p className="text-white font-bold text-[8px] uppercase tracking-wide line-clamp-1">
            {ranker.organisation}
          </p>
        </div>
      </div>

      <div className="space-y-0.5 pt-1.5 border-t border-white/10">
        <div className="flex items-center gap-1">
          <p className="text-[8px] font-medium text-white italic truncate">{ranker.designation}</p>
        </div>
        
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 truncate">
            <p className="text-[8px] font-bold text-slate-300 uppercase truncate">{ranker.branch}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0 bg-white/5 px-1 py-0.5 rounded">
            <p className="text-[8px] font-black text-gameGold">{ranker.selectionYear}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
));

const EmptyState = React.memo(({ onClear }: { onClear: () => void }) => (
  <div className="col-span-full py-40 flex flex-col items-center justify-center text-center px-6">
    <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
      Rankers will be updated soon.
    </h3>
    <p className="text-slate-500 font-bold max-w-md mx-auto text-lg leading-relaxed">
      We are currently verifying the latest result sheet from GATE, ESE and other technical examinations.
    </p>
    <button 
      onClick={onClear}
      className="mt-10 px-8 py-3 rounded-xl bg-gameTeal text-white font-black text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-xl"
    >
      Clear Selection
    </button>
  </div>
));

const RankersCTA = React.memo(() => (
  <section className="py-20 lg:py-24 bg-gameTeal relative overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_#0b8a91,_transparent)] opacity-40"></div>
    
    <div className="max-w-[1280px] mx-auto px-8 md:px-10 lg:px-12 relative z-10 text-center text-white">
      <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
      >
          <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-[1.1]">
            YOUR NAME COULD BE <br/>
            <span className="text-gameGold">ON THIS WALL</span>
          </h2>
          
          <p className="text-teal-50 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10 opacity-90 leading-relaxed">
            Join India's most trusted mentorship platform. Experience the visualized learning protocol that creates AIR 1s.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/#exams" 
              className="bg-white text-gameTeal px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-gameGold hover:text-black transition-all shadow-2xl hover:-translate-y-2 flex items-center justify-center gap-3 group"
            >
                START YOUR JOURNEY <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/courses" 
              className="bg-transparent border-2 border-white/20 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-white/10 transition-all flex items-center justify-center"
            >
                EXPLORE COURSES
            </Link>
          </div>
      </motion.div>
    </div>
  </section>
));

const RankerSkeleton = () => (
  <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden h-full flex flex-col animate-pulse">
    <div className="aspect-[4/5] bg-slate-200" />
    <div className="p-8 space-y-4">
      <div className="h-7 bg-slate-200 rounded-full w-3/4" />
      <div className="h-4 bg-slate-100 rounded-full w-1/2" />
      <div className="space-y-2 pt-4">
        <div className="h-3 bg-slate-50 rounded-full w-full" />
        <div className="h-3 bg-slate-50 rounded-full w-5/6" />
      </div>
      <div className="mt-auto pt-8 flex gap-3">
        <div className="h-12 bg-slate-100 rounded-2xl flex-1" />
        <div className="h-12 bg-slate-100 rounded-2xl flex-1" />
      </div>
    </div>
  </div>
);

const MarqueeRow = ({ items, direction = 'left', cardType = 'ranker' }: { items: Ranker[], direction?: 'left' | 'right', cardType?: 'ranker' | 'job', speed?: number }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const dragRef = useRef<{ down: boolean; startX: number; startLeft: number }>({ down: false, startX: 0, startLeft: 0 });
  const count = items ? items.length : 0;

  // Set the starting position to the middle set ONCE so the user can scroll
  // both directions and the loop stays seamless.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || count === 0) return;
    const setW = el.scrollWidth / 8;
    if (setW > 0) el.scrollLeft = setW * 3;
  }, [count]);

  // Gentle auto-scroll that the user can override by dragging/swiping. Never
  // resets position, so manual scrolling works.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || count === 0) return;
    const dir = direction === 'left' ? 1 : -1;
    let raf = 0;
    const loop = () => {
      const node = scrollRef.current;
      if (node) {
        const setW = node.scrollWidth / 8;
        if (!isPaused && !dragRef.current.down) node.scrollLeft += dir * 0.5;
        if (setW > 0) {
          if (node.scrollLeft >= setW * 6) node.scrollLeft -= setW * 3;
          else if (node.scrollLeft <= setW) node.scrollLeft += setW * 3;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPaused, direction, count]);

  const onDown = (e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    dragRef.current = { down: true, startX: e.pageX, startLeft: el.scrollLeft };
  };
  const onMove = (e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el || !dragRef.current.down) return;
    el.scrollLeft = dragRef.current.startLeft - (e.pageX - dragRef.current.startX);
  };
  const endDrag = () => { dragRef.current.down = false; };

  // Prev/next arrow controls — scroll a clear "page" of cards. Pause the
  // auto-scroll briefly on click so it doesn't fight the manual scroll
  // (important on touch, where there's no hover to pause it). The 8x track +
  // loop wrap-around keep it seamless at both ends.
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // One decisive jump (tap): most of the visible width.
  const nudge = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    setIsPaused(true);
    const amount = (el.clientWidth || 440) * 1.5; // bigger jump = faster browsing
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setIsPaused(false), 1600);
  };

  // Press-and-hold: after a short delay, fly through the cards continuously.
  const startHold = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    setIsPaused(true);
    nudge(dir); // immediate jump on press
    if (holdDelayRef.current) clearTimeout(holdDelayRef.current);
    holdDelayRef.current = setTimeout(() => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = setInterval(() => {
        const node = scrollRef.current;
        if (node) node.scrollLeft += dir === 'left' ? -28 : 28; // fast continuous glide
      }, 16);
    }, 300);
  };
  const stopHold = () => {
    if (holdDelayRef.current) { clearTimeout(holdDelayRef.current); holdDelayRef.current = null; }
    if (holdIntervalRef.current) { clearInterval(holdIntervalRef.current); holdIntervalRef.current = null; }
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setIsPaused(false), 1600);
  };

  if (!items || items.length === 0) return null;

  // Multiply items to ensure a seamless loop - 8x to handle any screen width
  const duplicatedItems = [...items, ...items, ...items, ...items, ...items, ...items, ...items, ...items];

  return (
    <div
      className="relative group/row"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => { setIsPaused(false); endDrag(); }}
    >
      <div
        ref={scrollRef}
        className="relative flex gap-4 overflow-x-auto no-scrollbar py-3 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={onDown}
        onMouseMove={onMove}
        onMouseUp={endDrag}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {duplicatedItems.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="w-[190px] md:w-[200px] shrink-0 pointer-events-none">
            {cardType === 'ranker' ? <RankerCard ranker={item} /> : <JobRankerCard ranker={item} />}
          </div>
        ))}
      </div>

      {/* Prev / Next navigation buttons — always visible, tappable on touch */}
      <button
        type="button"
        aria-label="Scroll left"
        onPointerDown={(e) => { e.preventDefault(); startHold('left'); }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur border border-slate-200 shadow-lg flex items-center justify-center text-slate-700 hover:bg-gameTeal hover:text-white hover:border-gameTeal transition-all select-none touch-none"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        aria-label="Scroll right"
        onPointerDown={(e) => { e.preventDefault(); startHold('right'); }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur border border-slate-200 shadow-lg flex items-center justify-center text-slate-700 hover:bg-gameTeal hover:text-white hover:border-gameTeal transition-all select-none touch-none"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

const RankersPage: React.FC = () => {
  const { rankers: firebaseRankers, jobSelections: firebaseJobSelections, loading: achieversLoading } = useAchievers();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    window.scrollTo(0, 0);
  }, []);

  // Performance guard: Don't render complex interactive content until mounted
  if (!hasMounted) {
    return <div className="min-h-screen bg-[#0f1115]" />;
  }

  const loading = achieversLoading;

  // Firebase "achievers" collection (type: Ranker / Job Selection) takes priority when populated,
  // falling back to the bundled mock sheet data when the collection has none of that type.
  const rankers: Ranker[] = firebaseRankers.length > 0
    ? firebaseRankers.map((r) => ({
        id: r.id,
        name: r.name,
        designation: 'GATE',
        category: 'GATE',
        image: r.image,
        college: r.college || undefined,
        organisation: r.organisation || undefined,
        selectionYear: r.selectionYear,
      }))
    : MOCK_RANKERS;

  const jobRankers: Ranker[] = firebaseJobSelections.length > 0
    ? firebaseJobSelections.map((j) => ({
        id: j.id,
        name: j.name,
        designation: j.designation,
        category: 'JOB',
        image: j.image,
        organisation: j.organisation,
        branch: j.branch,
        selectionYear: j.selectionYear,
      }))
    : MOCK_JOB_RANKERS;

  // Updated slicing to match user specific counts (10 in row 1, 20 in row 2 for rankers; 10+10 for jobs)
  const row1 = rankers.slice(0, 10) || [];
  const row2 = rankers.slice(10, 30) || [];

  const row3 = jobRankers.slice(0, 10) || [];
  const row4 = jobRankers.slice(10, 20) || [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-gameTeal selection:text-white -mt-20">
      
      {/* PREMIUM HERO SECTION - HEIGHT OPTIMIZED & VISIBILITY FIXED */}
      <section id="banner" className="relative pt-44 pb-14 lg:pt-56 lg:pb-20 overflow-hidden bg-[#0f1115] text-white">
         
         {/* Background Effects */}
         <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gameTeal/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
         <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gameGold/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

         <div className="max-w-[1280px] mx-auto px-8 md:px-10 lg:px-12 relative z-10 text-center">
            <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.8 }}
            >
               <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-4">
                  <span className="text-[9px] font-black text-gameGold uppercase tracking-[0.3em]">Success Records</span>
               </div>

               <h1 className="text-4xl md:text-6xl lg:text-7xl font-black mb-3 tracking-tighter leading-[0.9]">
                  THE HALL OF <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gameTeal via-teal-400 to-gameGold underline decoration-white/20 decoration-8 underline-offset-8">EXCELLENCE</span>
               </h1>
               
               <p className="text-base md:text-xl text-slate-400 font-bold max-w-2xl mx-auto leading-relaxed mt-4">
                  Celebrating the brilliance and hard work of students who mastered the engineering GAME.
               </p>
            </motion.div>
         </div>
      </section>

      {/* SECTION 1: Toppers Showcase / Featured Rankers - Detailed Profiles */}
      <section className="py-8 lg:py-10 bg-gameTealDark relative overflow-hidden">
         <div className="max-w-[1280px] mx-auto px-8 mb-6 text-center">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight">
               Gaurav Sir&apos;s Students in Reputed Jobs
            </h2>
         </div>

         <div className="max-w-full mx-auto relative z-10">
            {loading ? (
               <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => <RankerSkeleton key={i} />)}
               </div>
            ) : jobRankers.length > 0 ? (
               <div className="space-y-4">
                  <MarqueeRow items={row3} direction="left" speed={120} cardType="job" />
                  <MarqueeRow items={row4} direction="right" speed={120} cardType="job" />
               </div>
            ) : null}
         </div>
      </section>

      {/* SECTION 2: Results Carousel / Slider - Wide Array of Success */}
      <section id="spotlight-rankers" className="py-8 lg:py-10 bg-slate-200 relative overflow-hidden border-b border-slate-300 scroll-mt-28">
         <div className="max-w-[1280px] mx-auto px-8 mb-6 text-center">
            <h2 className="text-3xl md:text-5xl font-black text-gameTeal mb-2 tracking-tight">
               Spotlight on our Rankers
            </h2>
         </div>

         <div className="max-w-full mx-auto relative z-10">
            {loading ? (
               <div className="max-w-[1280px] mx-auto px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => <RankerSkeleton key={i} />)}
               </div>
            ) : rankers.length > 0 ? (
               <div className="space-y-4">
                  <MarqueeRow items={row1} direction="left" speed={100} />
                  <MarqueeRow items={row2} direction="right" speed={100} />
               </div>
            ) : (
               <div className="max-w-[1280px] mx-auto px-8 text-center pt-10">
                  <EmptyState onClear={() => {}} />
               </div>
            )}
         </div>
      </section>

      <TestimonialsText />

      {/* Our Achievers Are Placed In — placement logos */}
      <PlacedInStrip />

      <RankersCTA />

    </div>
  );
};

export default RankersPage;
