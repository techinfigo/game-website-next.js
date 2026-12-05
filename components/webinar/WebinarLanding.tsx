'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check, Clock, Star, Play, Youtube, BookOpen, Smartphone, ChevronDown, ArrowRight, ShieldCheck,
} from 'lucide-react';
import type { WebinarContent } from '@/lib/webinarContent';
import { CREDIBILITY, FREE_RESOURCES, FIXED_FAQS, UPCOMING } from '@/lib/webinarContent';
import ExamFitFinder, { type AdmitData } from './ExamFitFinder';
import AdmitCard from './AdmitCard';

const Logo = () => (
  <div className="flex items-center gap-2">
    <span className="w-8 h-8 rounded-lg bg-black flex items-center justify-center text-[#e8b93a] font-black">G</span>
    <span className="leading-none"><span className="block text-base font-black text-white">G<span className="text-[#e8b93a]">A</span>ME</span><span className="block text-[6px] font-black tracking-[0.25em] text-white/50 mt-0.5">THE WINNER&apos;S CHOICE</span></span>
  </div>
);

function Countdown({ iso }: { iso: string }) {
  const [t, setT] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const target = new Date(iso).getTime();
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      setT({ d: Math.floor(ms / 86400000), h: Math.floor((ms % 86400000) / 3600000), m: Math.floor((ms % 3600000) / 60000), s: Math.floor((ms % 60000) / 1000) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  const box = (v: number, l: string) => (
    <div className="bg-[#14433b] rounded-xl px-3 py-2.5 text-center flex-1 min-w-0">
      <div className="text-2xl lg:text-3xl font-black text-white tabular-nums leading-none">{String(v).padStart(2, '0')}</div>
      <div className="text-[9px] font-black uppercase tracking-widest text-white/45 mt-1">{l}</div>
    </div>
  );
  if (!t) return null;
  return <div className="flex gap-2 max-w-sm">{box(t.d, 'Days')}{box(t.h, 'Hrs')}{box(t.m, 'Min')}{box(t.s, 'Sec')}</div>;
}

export default function WebinarLanding({ content }: { content: WebinarContent }) {
  const [admit, setAdmit] = useState<AdmitData | null>(null);
  const finderRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const el = finderRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && !admit), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [admit]);

  if (admit) return <AdmitCard content={content} admit={admit} />;

  const scrollToFinder = () => finderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const w = content.whoForQuestion;

  return (
    <div className="bg-[#faf6ea] text-slate-900 pb-24 lg:pb-0">
      {/* Top bar */}
      <div className="bg-[#0f2e29]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-4 flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#e8b93a] border border-[#e8b93a]/40 rounded-full px-3 py-1">Free · Live</span>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-[#0f2e29] relative overflow-hidden"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '28px 28px' }}>
        <div className="max-w-6xl mx-auto px-5 lg:px-8 pt-6 lg:pt-14 pb-8 lg:pb-16 lg:grid lg:grid-cols-2 lg:gap-12 lg:items-start">
          <div>
            <span className="inline-block text-[10px] font-black uppercase tracking-widest bg-white/5 text-[#e8b93a] px-3 py-1.5 rounded">{content.tagLine}</span>
            <h1 className="text-[32px] lg:text-[52px] leading-[1.08] font-black text-white mt-4">{content.headline1} <span className="text-[#e8b93a]">{content.headline2}</span></h1>
            <p className="text-white/70 mt-4 leading-relaxed lg:text-lg lg:max-w-lg">{content.promise}</p>
            <p className="text-sm lg:text-base text-white/80 mt-4"><span className="font-black text-[#e8b93a]">FOR:</span> {content.audience}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Pill>{content.dateLabel}</Pill><Pill>{content.timeLabel}</Pill><Pill>{content.platform}</Pill><Pill gold>100% Free</Pill>
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mt-6 mb-2">Session starts in</p>
            <Countdown iso={content.dateTimeISO} />
          </div>
          <div ref={finderRef} id="register" className="mt-6 lg:mt-0 scroll-mt-4">
            <div className="lg:max-w-md lg:ml-auto"><ExamFitFinder content={content} onComplete={setAdmit} /></div>
          </div>
        </div>
      </section>

      {/* Credibility strip */}
      <section className="bg-[#e8b93a]">
        <div className="max-w-6xl mx-auto px-4 py-4 lg:py-6 grid grid-cols-3 gap-2 lg:gap-8">
          {CREDIBILITY.map((c) => (
            <div key={c.big} className="text-center">
              <p className="font-black text-[#0f2e29] leading-tight lg:text-xl">{c.big}</p>
              <p className="text-[10px] lg:text-sm font-bold text-[#0f2e29]/70 leading-tight mt-0.5">{c.small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <Section kicker="Who is this for">
        <H>{content.whoForHeading}</H>
        {content.whoForBullets && (
          <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3">
            {content.whoForBullets.map((b) => (
              <div key={b} className="bg-white rounded-xl p-4 flex gap-3 items-start border border-slate-100">
                <span className="w-6 h-6 rounded-full bg-[#0f2e29] text-[#e8b93a] flex items-center justify-center shrink-0 mt-0.5"><Check size={14} strokeWidth={3} /></span>
                <p className="font-bold text-slate-800 leading-snug">{b}</p>
              </div>
            ))}
          </div>
        )}
        {w && (
          <div className="bg-white rounded-2xl p-5 mt-4 border border-slate-100 lg:max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sm font-black text-slate-900"><span className="bg-[#0f2e29] text-white text-[10px] px-1.5 py-0.5 rounded">Q.1</span> {w.question}</span>
            <div className="space-y-2 mt-3">
              {w.options.map((o, i) => (
                <div key={o} className={`flex items-center gap-3 rounded-xl px-4 py-3 border font-bold text-sm ${i === w.correctIndex ? 'bg-[#e8b93a] border-[#e8b93a] text-[#0f2e29]' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${i === w.correctIndex ? 'bg-[#0f2e29] text-white' : 'bg-slate-100 text-slate-500'}`}>{String.fromCharCode(65 + i)}</span>{o}
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-[#0f3a33] mt-3">{w.answerLine}</p>
          </div>
        )}
      </Section>

      {/* Video */}
      {content.video && (
        <Section kicker="60-second reason" dark>
          <H dark>Why this session is worth your evening</H>
          <div className="mt-4 rounded-2xl overflow-hidden relative bg-black aspect-video flex items-center justify-center lg:max-w-3xl">
            {content.video.poster
              ? <img src={content.video.poster} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
              : <div className="absolute inset-0 bg-gradient-to-br from-[#14433b] to-[#0a211d]" />}
            <span className="relative z-10 w-14 h-14 rounded-full bg-[#e8b93a] text-[#0f2e29] flex items-center justify-center"><Play size={24} fill="currentColor" /></span>
          </div>
          <p className="text-white/60 text-sm mt-3">{content.video.note}</p>
        </Section>
      )}

      {/* What you walk away with */}
      <Section kicker="Answer key" dark>
        <H dark>What you walk away with</H>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3">
          {content.walkAway.map((it, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 lg:p-5">
              <p className="font-black text-white">{it.title}</p>
              <p className="text-sm text-white/55 mt-0.5">{it.line}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Agenda */}
      <Section kicker="Your question paper for 60 minutes">
        <H>Inside the 60 minutes</H>
        <div className="mt-4 space-y-2.5 lg:max-w-2xl">
          {content.agenda.map((a, i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-slate-100 flex gap-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#e8b93a] bg-[#0f2e29] rounded px-1.5 py-0.5 h-fit">{`S${i + 1}`}</span>
              <div className="flex-1"><p className="font-black text-slate-900">{a.name}</p><p className="text-sm text-slate-500 mt-0.5">{a.line}</p></div>
              <span className="text-[11px] font-black text-slate-400 flex items-center gap-1 h-fit"><Clock size={12} /> {a.minutes}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Host + offer */}
      <Section kicker="Your mentor">
        <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:items-stretch space-y-3 lg:space-y-0 mt-1">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 flex gap-4">
            {content.host.photo
              ? <img src={content.host.photo} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
              : <div className="w-20 h-20 rounded-xl bg-[#0f2e29] flex items-center justify-center text-[#e8b93a] font-black text-3xl shrink-0">G</div>}
            <div><h3 className="font-black text-slate-900">{content.host.name}</h3><p className="text-xs font-bold text-[#0f3a33]">{content.host.title}</p><p className="text-sm text-slate-500 mt-1.5 leading-snug">{content.host.bio}</p></div>
          </div>
          {content.offer && (
            <div className="bg-[#e8b93a] rounded-2xl p-5 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#0f2e29]/70">For people who attend live</p>
              <p className="font-black text-[#0f2e29] mt-1.5 text-lg">{content.offer}</p>
            </div>
          )}
        </div>
      </Section>

      {/* Results (placeholder template — fill with real, verified proof before running) */}
      <Section kicker="Our results">
        <H>Selections from GAME students</H>
        <p className="text-xs text-slate-400 mt-1">Add verified selections only — real photo, name, exam and rank. Leave empty to hide.</p>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-dashed border-slate-200 flex gap-3 items-center">
              <div className="w-12 h-12 rounded-lg bg-slate-100 shrink-0" />
              <div className="flex-1"><p className="font-black text-slate-400">[Student name]</p><p className="text-sm text-slate-300">[Exam · year] · [Rank or selection]</p></div>
              <ShieldCheck size={16} className="text-slate-300" />
            </div>
          ))}
        </div>
      </Section>

      {/* Reviews (placeholder template) */}
      <Section kicker="What students say">
        <H>Reviews from past webinars</H>
        <p className="text-xs text-slate-400 mt-1">Add real student reviews with a star rating. Leave empty to hide.</p>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-dashed border-slate-200">
              <div className="flex gap-0.5 text-slate-300 mb-2">{Array.from({ length: 5 }).map((_, s) => <Star key={s} size={13} fill="currentColor" />)}</div>
              <p className="text-sm text-slate-400">&ldquo;[Student review in one or two lines]&rdquo;</p>
              <p className="text-xs font-bold text-slate-300 mt-2">[Student name] · [Webinar attended]</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Upcoming */}
      <Section kicker="Coming up next" dark>
        <H dark>Next on the schedule</H>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {UPCOMING.map((u) => (
            <button key={u.title} onClick={scrollToFinder} className="w-full text-left bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3 hover:bg-white/10 transition-all">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#e8b93a] bg-[#0f2e29] border border-[#e8b93a]/30 rounded px-1.5 py-1 h-fit">Live</span>
              <div className="flex-1"><p className="font-black text-white leading-tight">{u.title}</p><p className="text-xs text-white/45 mt-0.5">{u.audience}</p></div>
              <ArrowRight size={16} className="text-white/40" />
            </button>
          ))}
        </div>
      </Section>

      {/* Free resources */}
      <Section kicker="While you wait">
        <H>Start learning free today</H>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {FREE_RESOURCES.map((r, i) => (
            <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer" className="bg-white rounded-xl p-4 border border-slate-100 flex items-center gap-3 hover:border-slate-300 transition-all">
              <span className="w-10 h-10 rounded-lg bg-[#0f2e29] text-[#e8b93a] flex items-center justify-center shrink-0">{i === 0 ? <Youtube size={18} /> : i === 1 ? <BookOpen size={18} /> : <Smartphone size={18} />}</span>
              <div className="flex-1"><p className="font-black text-slate-900 leading-tight">{r.label}</p><p className="text-xs text-slate-400">{r.sub}</p></div>
              <span className="text-xs font-black text-[#0f3a33]">{r.cta}</span>
            </a>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section kicker="Quick answers">
        <H>Questions, answered</H>
        <div className="mt-4 space-y-2 lg:max-w-2xl">
          {[...FIXED_FAQS, ...(content.faqCustom ? [content.faqCustom] : [])].map((f) => (
            <details key={f.q} className="bg-white rounded-xl border border-slate-100 group">
              <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer font-bold text-slate-800 list-none">
                {f.q} <ChevronDown size={18} className="text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
              </summary>
              <p className="px-4 pb-4 text-sm text-slate-500 leading-relaxed -mt-1">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Final CTA */}
      <section className="bg-[#0f2e29]">
        <div className="max-w-2xl mx-auto px-5 py-10 lg:py-16 text-center">
          <h2 className="text-3xl lg:text-4xl font-black text-white leading-tight">Your seat is <span className="text-[#e8b93a]">one minute</span> away.</h2>
          <p className="text-white/60 mt-3">{content.dateLabel} · {content.timeLabel} · {content.platform}</p>
          <button onClick={scrollToFinder} className="mt-6 w-full sm:w-auto sm:px-12 bg-[#e8b93a] text-[#0f2e29] font-black py-3.5 rounded-xl hover:brightness-105 transition-all">Save My Free Seat</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a211d] px-5 py-6 text-center">
        <p className="text-xs text-white/40">Call 9027615394 or 6396293329 · www.gameacademy.in</p>
        <p className="text-[10px] text-white/25 mt-1">GAME Academy · The Winner&apos;s Choice</p>
      </footer>

      {/* Sticky CTA (mobile) */}
      {showSticky && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <div className="flex-1"><p className="text-[11px] font-bold text-slate-400 leading-none">Free · Live · {content.dateLabel}</p><p className="font-black text-slate-900 text-sm leading-tight mt-0.5">Save your free seat</p></div>
            <button onClick={scrollToFinder} className="bg-[#e8b93a] text-[#0f2e29] font-black text-sm px-5 py-3 rounded-xl shrink-0">Save My Free Seat</button>
          </div>
        </div>
      )}
    </div>
  );
}

const Pill = ({ children, gold }: { children: React.ReactNode; gold?: boolean }) => (
  <span className={`text-xs font-bold px-3 py-1.5 rounded-lg ${gold ? 'bg-[#e8b93a] text-[#0f2e29]' : 'bg-white/8 text-white/80 border border-white/10'}`}>{children}</span>
);

const Section = ({ children, kicker, dark }: { children: React.ReactNode; kicker: string; dark?: boolean }) => (
  <section className={dark ? 'bg-[#0f2e29]' : ''}>
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8 lg:py-12">
      <p className={`text-[10px] font-black uppercase tracking-widest ${dark ? 'text-[#e8b93a]' : 'text-[#0f3a33]'}`}>{kicker}</p>
      {children}
    </div>
  </section>
);

const H = ({ children, dark }: { children: React.ReactNode; dark?: boolean }) => (
  <h2 className={`text-2xl lg:text-3xl font-black mt-1 leading-tight ${dark ? 'text-white' : 'text-slate-900'}`}>{children}</h2>
);
