'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUpRight, ChevronRight, ChevronDown, PlayCircle, ShieldCheck,
  Timer, Search, Brain, MonitorPlay, FileText, BarChart3, Flag, Target, Smartphone, Lock,
  type LucideIcon,
} from 'lucide-react';
import AchieversSection from './AchieversSection';
import { DEFAULT_TEST_SERIES, type TestSeriesContent, type IconName } from '@/lib/testSeriesContent';

// Map the icon names stored in the admin to the actual lucide components.
const ICON_MAP: Record<IconName, LucideIcon> = {
  Timer, Search, Brain, MonitorPlay, FileText, BarChart3, Flag, Target, Smartphone, ShieldCheck, Lock, PlayCircle,
};
const iconFor = (name: string): LucideIcon => ICON_MAP[name as IconName] ?? Target;

export default function TestSeriesPage({ content }: { content?: TestSeriesContent }) {
  const c = content ?? DEFAULT_TEST_SERIES;
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openTour, setOpenTour] = useState<number | null>(0);

  // "Explore Test Series" → two exam-specific buttons to the Vijeta store.
  const PortalButton = ({ solid = true, className = '' }: { solid?: boolean; className?: string }) => {
    const cls = `inline-flex items-center gap-2 font-black px-6 py-3.5 rounded-full transition-all ${solid ? 'bg-[#f2c537] text-[#0f2a2b] hover:brightness-105' : 'border border-white/25 text-white hover:bg-white/10'} ${className}`;
    return (
      <div className="flex flex-wrap gap-3">
        <a href={c.vijetaGate} target="_blank" rel="noopener noreferrer" className={cls}>GATE Test Series <ArrowUpRight size={16} /></a>
        <a href={c.vijetaSscje} target="_blank" rel="noopener noreferrer" className={cls}>SSC-JE Test Series <ArrowUpRight size={16} /></a>
      </div>
    );
  };

  return (
    <div className="bg-[#eef2ef] text-[#0f2a2b] font-sans">
      {/* ===== Hero ===== */}
      <section className="relative -mt-20 pt-44 md:pt-48 pb-24 overflow-hidden bg-gradient-to-br from-[#06403f] via-[#075d63] to-[#06403f] text-white">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-[#f2c537]/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 lg:px-12 relative z-10">
          <nav className="text-[11px] text-teal-200/80 mb-6 flex items-center gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link><ChevronRight size={12} /><span className="text-white">Test Series</span>
          </nav>
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 mb-6">
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#f2c537]">{c.heroBadge}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black leading-[1.02] tracking-tight mb-5">
                {c.heroTitleLine1}<br /><span className="text-[#f2c537]">{c.heroTitleHighlight}</span>
              </h1>
              <p className="text-slate-200 text-lg max-w-xl mb-7 leading-relaxed">{c.heroSubtitle}</p>
              <div className="flex flex-wrap items-center gap-4">
                <PortalButton />
                <span className="text-sm text-teal-100">{c.heroEnrolledText} <a href={c.portalUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-white">Sign in on the portal.</a></span>
              </div>
            </motion.div>

            {/* Portal preview card */}
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-2xl p-5 text-[#0f2a2b]">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f2c537]" /><span className="w-2.5 h-2.5 rounded-full bg-slate-200" /><span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                <span className="ml-2 text-[10px] font-black uppercase tracking-widest text-slate-400">GAME Test Portal</span>
              </div>
              <div className="font-black mb-3">{c.previewTitle}</div>
              {c.previewSteps.map((t, i) => (
                <div key={i} className={`flex items-center gap-3 px-3 py-3 rounded-xl mb-2 ${i === 1 ? 'bg-[#075d63]/8 border border-[#075d63]/30' : 'bg-slate-50'}`}>
                  <span className="w-6 h-6 rounded-full bg-[#075d63] text-white text-xs font-black flex items-center justify-center">{i + 1}</span>
                  <span className="font-bold text-sm">{t}</span>
                </div>
              ))}
              <p className="text-[10px] text-slate-400 mt-2">{c.previewNote}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Exam chips strip */}
      <section className="px-5 md:px-10 lg:px-12 -mt-10 relative z-20">
        <div className="max-w-[1280px] mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 p-5 flex flex-col lg:flex-row lg:items-center gap-4">
          <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 shrink-0">{c.chipsLabel}</span>
          <div className="flex flex-wrap gap-2 flex-1">
            {c.chips.map((chip) => <span key={chip} className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm font-bold">{chip}</span>)}
          </div>
          <p className="text-[11px] text-slate-400 lg:max-w-[220px]">{c.chipsNote}</p>
        </div>
      </section>

      {/* ===== Why a test series ===== */}
      <section className="px-5 md:px-10 lg:px-12 py-14">
        <div className="max-w-[1280px] mx-auto">
          <h2 className="text-2xl md:text-4xl font-black mb-1">{c.whyTitle}</h2>
          <p className="text-sm text-slate-500 mb-6">{c.whySubtitle}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {c.levels.map((l) => (
              <div key={l.title} className={`rounded-2xl p-6 ${l.boss ? 'bg-[#06403f] text-white' : 'bg-white border border-slate-200'}`}>
                <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mb-3 ${l.boss ? 'bg-[#f2c537] text-[#0f2a2b]' : 'bg-[#075d63]/10 text-[#075d63]'}`}>{l.tag}</span>
                <h3 className="text-lg font-black mb-1">{l.title}</h3>
                <p className={`text-sm leading-relaxed ${l.boss ? 'text-slate-300' : 'text-slate-500'}`}>{l.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {c.benefits.map((b) => {
              const Icon = iconFor(b.icon);
              return (
                <div key={b.title} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <Icon size={22} className="text-[#075d63] mb-2" />
                  <h3 className="font-black mb-1">{b.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Three clicks ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[1280px] mx-auto">
          <h2 className="text-2xl md:text-4xl font-black mb-1">{c.stepsTitle}</h2>
          <p className="text-sm text-slate-500 mb-6">{c.stepsSubtitle}</p>
          <div className="grid md:grid-cols-3 gap-4 mb-5">
            {c.steps.map((s) => (
              <div key={s.n} className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="w-9 h-9 rounded-full bg-[#075d63] text-white font-black flex items-center justify-center mb-3">{s.n}</div>
                <h3 className="font-black mb-1">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="bg-[#fff8e1] border border-[#f2c537]/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-sm font-bold text-[#7a5b00]"><Lock size={15} /> {c.bannerText}</span>
            <a href={c.portalUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-1.5 text-sm font-black text-[#075d63] hover:underline">{c.bannerCta} <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </section>

      {/* ===== See the portal (walkthrough + tour) ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[1280px] mx-auto grid lg:grid-cols-2 gap-6 items-start">
          <div className="relative rounded-2xl overflow-hidden bg-[#0f2a2b] aspect-video flex items-center justify-center">
            <span className="absolute top-4 left-4 text-[10px] font-black uppercase tracking-widest bg-[#f2c537] text-[#0f2a2b] px-2 py-1 rounded">{c.walkthroughLabel}</span>
            <div className="text-center text-white/80">
              <PlayCircle size={56} className="mx-auto mb-2 text-[#f2c537]" />
              <p className="text-sm font-bold">{c.walkthroughTitle}</p>
              <p className="text-[11px] text-white/40">{c.walkthroughNote}</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-black mb-1">{c.portalTitle}</h2>
            <p className="text-sm text-slate-500 mb-4">{c.portalSubtitle}</p>
            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 mb-5">
              {c.tour.map((t, i) => (
                <div key={i}>
                  <button onClick={() => setOpenTour(openTour === i ? null : i)} className="w-full flex items-center justify-between gap-4 py-3.5 text-left">
                    <span className="font-bold text-sm">{t}</span>
                    <ChevronDown size={16} className={`shrink-0 text-[#075d63] transition-transform ${openTour === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openTour === i && <p className="text-sm text-slate-500 pb-3.5 -mt-1">{c.tourStepNote}</p>}
                </div>
              ))}
            </div>
            <PortalButton solid={false} className="!text-[#075d63] !border-[#075d63]/30 hover:!bg-[#075d63]/5" />
          </div>
        </div>
      </section>

      {/* ===== Inside the portal ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[1280px] mx-auto">
          <h2 className="text-2xl md:text-3xl font-black mb-1">{c.insideTitle}</h2>
          <p className="text-sm text-slate-500 mb-6">{c.insideSubtitle}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {c.inside.map((f) => {
              const Icon = iconFor(f.icon);
              return (
                <div key={f.title} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#075d63]/10 text-[#075d63] flex items-center justify-center shrink-0"><Icon size={20} /></div>
                  <div><h3 className="font-black mb-1">{f.title}</h3><p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== Founder block ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[1280px] mx-auto rounded-3xl bg-gradient-to-br from-[#06403f] to-[#0f2a2b] text-white p-7 md:p-10 grid lg:grid-cols-[260px_1fr] gap-8 items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f2c537]/10 rounded-full blur-3xl" />
          <img src={c.founderImage} alt={c.founderTitleHighlight} referrerPolicy="no-referrer" className="relative z-10 w-full h-64 object-cover object-top rounded-2xl border border-white/10" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-[#f2c537] mb-2">{c.founderKicker}</div>
            <h2 className="text-2xl md:text-3xl font-black mb-3">{c.founderTitlePre} <span className="text-[#f2c537]">{c.founderTitleHighlight}</span></h2>
            <p className="text-slate-300 italic mb-6 max-w-xl border-l-2 border-[#f2c537] pl-4">{c.founderQuote}</p>
            <div className="grid grid-cols-3 gap-3 max-w-lg mb-6">
              {c.founderStats.map((s) => (
                <div key={s.l} className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <div className="text-2xl font-black text-[#f2c537]">{s.v}</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-400">{s.l}</div>
                </div>
              ))}
            </div>
            <PortalButton />
          </div>
        </div>
      </section>

      {/* ===== Spotlight on our Results (shared AchieversSection, as on the home page) ===== */}
      <AchieversSection />
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[1280px] mx-auto flex justify-center"><PortalButton /></div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-14">
        <div className="max-w-[900px] mx-auto">
          <h2 className="text-2xl md:text-3xl font-black mb-5">{c.faqTitle}</h2>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {c.faqs.map((f, i) => (
              <div key={i}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between gap-4 py-4 text-left">
                  <span className="font-bold">{f.q}</span>
                  <ChevronDown size={18} className={`shrink-0 text-[#075d63] transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="text-sm text-slate-600 pb-4 -mt-1 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Final CTA ===== */}
      <section className="px-5 md:px-10 lg:px-12 pb-16">
        <div className="max-w-[1280px] mx-auto rounded-3xl bg-gradient-to-br from-[#06403f] to-[#0f2a2b] text-white p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#f2c537]/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black mb-2">{c.ctaTitle}</h2>
            <p className="text-slate-300 mb-6">{c.ctaSubtitle}</p>
            <div className="flex justify-center"><PortalButton /></div>
          </div>
        </div>
        <p className="max-w-[1280px] mx-auto text-[11px] text-slate-400 mt-5 flex items-center gap-1.5">
          <ShieldCheck size={13} /> {c.disclaimer}
        </p>
      </section>
    </div>
  );
}
