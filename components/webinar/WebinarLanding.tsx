'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Play, ArrowRight } from 'lucide-react';
import type { WebinarContent } from '@/lib/webinarContent';
import { CREDIBILITY, FREE_RESOURCES, FIXED_FAQS } from '@/lib/webinarContent';
import ExamFitFinder, { type AdmitData } from './ExamFitFinder';
import AdmitCard from './AdmitCard';
import AchieversSection from '../AchieversSection';
import TestimonialsText from '../TestimonialsText';

// Pull the YouTube id out of any common YouTube link form so an admin-pasted
// link actually plays instead of showing a dead placeholder.
function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

const Logo = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/game-logo.webp" alt="GAME Academy" className="h-9 w-auto" />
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
    <div className="bg-[#075d63] rounded-xl px-3 py-2.5 text-center flex-1 min-w-0">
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

  if (admit) return <AdmitCard content={content} admit={admit} onBack={() => setAdmit(null)} />;

  const scrollToFinder = () => finderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const w = content.whoForQuestion;

  return (
    <div className="bg-[#faf6ea] text-slate-900 pb-24 lg:pb-0">
      {/* Top bar */}
      <div className="bg-[#054a4f]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-4 flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#f2c537] border border-[#f2c537]/40 rounded-full px-3 py-1">Free · Live</span>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-[#054a4f] relative overflow-hidden"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '28px 28px' }}>
        <div className="max-w-6xl mx-auto px-5 lg:px-8 pt-6 lg:pt-14 pb-8 lg:pb-16 lg:grid lg:grid-cols-2 lg:gap-12 lg:items-start">
          <div>
            <span className="inline-block text-[10px] font-black uppercase tracking-widest bg-white/5 text-[#f2c537] px-3 py-1.5 rounded">{content.tagLine}</span>
            <h1 className="text-[32px] lg:text-[52px] leading-[1.08] font-black text-white mt-4">{content.headline1} <span className="text-[#f2c537]">{content.headline2}</span></h1>
            <p className="text-white/70 mt-4 leading-relaxed lg:text-lg lg:max-w-lg">{content.promise}</p>
            <p className="text-sm lg:text-base text-white/80 mt-4"><span className="font-black text-[#f2c537]">FOR:</span> {content.audience}</p>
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
      <section className="bg-[#f2c537]">
        <div className="max-w-6xl mx-auto px-4 py-4 lg:py-6 grid grid-cols-3 gap-2 lg:gap-8">
          {CREDIBILITY.map((c) => (
            <div key={c.big} className="text-center">
              <p className="font-black text-[#054a4f] leading-tight lg:text-xl">{c.big}</p>
              <p className="text-[10px] lg:text-sm font-bold text-[#054a4f]/70 leading-tight mt-0.5">{c.small}</p>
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
              <div key={b} className="bg-white rounded-xl p-4 flex gap-3 items-start shadow-sm">
                <span className="w-6 h-6 rounded-full bg-[#054a4f] text-[#f2c537] flex items-center justify-center shrink-0 mt-0.5"><Check size={14} strokeWidth={3} /></span>
                <p className="font-bold text-slate-800 leading-snug">{b}</p>
              </div>
            ))}
          </div>
        )}
        {w && (
          <div className="bg-white rounded-2xl p-5 mt-4 border border-slate-100 lg:max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sm font-black text-slate-900"><span className="bg-[#054a4f] text-white text-[10px] px-1.5 py-0.5 rounded">Q.1</span> {w.question}</span>
            <div className="space-y-2 mt-3">
              {w.options.map((o, i) => (
                <div key={o} className={`flex items-center gap-3 rounded-xl px-4 py-3 border font-bold text-sm ${i === w.correctIndex ? 'bg-[#f2c537] border-[#f2c537] text-[#054a4f]' : 'bg-white border-slate-200 text-slate-700'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${i === w.correctIndex ? 'bg-[#054a4f] text-white' : 'bg-slate-100 text-slate-500'}`}>{String.fromCharCode(65 + i)}</span>{o}
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-[#075d63] mt-3">{w.answerLine}</p>
          </div>
        )}
      </Section>

      {/* Video */}
      {content.video && (content.video.url || content.video.note || content.video.poster) && (
        <Section kicker="60 seconds with Sir">
          <H>Why this session is worth your evening</H>
          {(() => {
            const url = content.video.url?.trim();
            const yt = url ? youtubeId(url) : null;
            const isFile = !!url && /\.(mp4|webm|ogg)(\?|$)/i.test(url);

            // A real, playable link → embed it so the video actually plays.
            if (yt || isFile) {
              return (
                <div className="mt-4 lg:max-w-3xl">
                  <div className="rounded-2xl overflow-hidden relative bg-black aspect-video">
                    {yt ? (
                      <iframe
                        className="absolute inset-0 w-full h-full"
                        src={`https://www.youtube.com/embed/${yt}`}
                        title="Webinar video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      // eslint-disable-next-line jsx-a11y/media-has-caption
                      <video className="absolute inset-0 w-full h-full" src={url!} poster={content.video.poster} controls playsInline />
                    )}
                  </div>
                  {content.video.note && <p className="mt-3 text-sm text-slate-500 font-medium">{content.video.note}</p>}
                </div>
              );
            }

            // No playable link → placeholder (click through if a non-video URL was given).
            const placeholder = (
              <div className="mt-4 rounded-2xl overflow-hidden relative bg-black aspect-video lg:max-w-3xl">
                {content.video.poster
                  ? <img src={content.video.poster} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  : <div className="absolute inset-0 bg-gradient-to-br from-[#075d63] to-[#04363a]" />}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-14 h-14 rounded-full bg-[#f2c537] text-[#054a4f] flex items-center justify-center"><Play size={24} fill="currentColor" /></span>
                </div>
                {content.video.note && (
                  <div className="absolute left-3 bottom-3 max-w-[88%] bg-[#054a4f]/90 text-white text-sm font-bold rounded-lg px-3 py-2 leading-snug">{content.video.note}</div>
                )}
              </div>
            );
            return url
              ? <a href={url} target="_blank" rel="noopener noreferrer" className="block">{placeholder}</a>
              : placeholder;
          })()}
        </Section>
      )}

      {/* What you walk away with — takeaway cards (distinct from the "who it's for" checklist) */}
      <Section kicker="Answer key">
        <H>What you will walk away with</H>
        <p className="text-sm text-slate-500 mt-1 lg:max-w-lg">Things you can use the very next morning — takeaways, not theory.</p>
        <div className="mt-5 grid sm:grid-cols-2 gap-3 lg:gap-4">
          {content.walkAway.map((it, i) => (
            <div
              key={i}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#075d63] to-[#054a4f] p-5 lg:p-6 shadow-lg shadow-[#054a4f]/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="pointer-events-none absolute -right-2 -top-5 text-[96px] font-black leading-none text-white/[0.06] select-none">{i + 1}</span>
              <span className="relative inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#f2c537] text-[#054a4f] font-black text-lg shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">{i + 1}</span>
              <p className="relative font-black text-white text-lg mt-4 leading-tight">{it.title}</p>
              <p className="relative text-sm text-white/65 mt-1.5 leading-relaxed">{it.line}</p>
              <span className="relative mt-4 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#f2c537] opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">You take this home <ArrowRight size={13} /></span>
            </div>
          ))}
        </div>
      </Section>

      {/* Agenda */}
      <Section kicker="The session, set like a paper" dark>
        <H dark>Your question paper for {content.agenda.reduce((s, a) => s + (parseInt(a.minutes) || 0), 0)} minutes</H>
        <div className="mt-4 space-y-2.5 lg:max-w-2xl">
          {content.agenda.map((a, i) => (
            <div key={i} className="bg-white rounded-xl p-4 lg:p-5 flex gap-4 items-start">
              <span className="w-10 h-10 rounded-full bg-[#f2c537] text-[#054a4f] font-black flex items-center justify-center shrink-0">{String.fromCharCode(65 + i)}</span>
              <div className="flex-1">
                <p className="text-[11px] font-black uppercase tracking-widest text-[#075d63]">Section {String.fromCharCode(65 + i)} · {a.minutes}</p>
                <p className="font-black text-slate-900 mt-1">{a.name}</p>
                <p className="text-sm text-slate-500 mt-0.5">{a.line}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Host + offer */}
      <Section kicker="Your mentor">
        <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:items-stretch space-y-3 lg:space-y-0 mt-1">
          {/* Mentor card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 flex gap-5 items-center">
            {content.host.photo
              ? <img src={content.host.photo} alt={content.host.name} className="w-24 h-28 md:w-28 md:h-32 rounded-2xl object-cover object-top shrink-0" />
              : <div className="w-24 h-28 md:w-28 md:h-32 rounded-2xl bg-[#054a4f] flex items-center justify-center text-[#f2c537] font-black text-5xl shrink-0">G</div>}
            <div><h3 className="font-black text-slate-900 text-lg">{content.host.name}</h3><p className="text-xs font-bold text-[#075d63]">{content.host.title}</p><p className="text-sm text-slate-500 mt-1.5 leading-snug">{content.host.bio}</p></div>
          </div>

          {/* Offer — horizontal ticket (beside the mentor card) */}
          {content.offer && (
            <div className="relative bg-[#f2c537] rounded-2xl overflow-hidden">
              <div className="flex flex-col sm:flex-row h-full">
                <div className="flex-1 p-5 lg:p-6 flex flex-col justify-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#054a4f]/70">For people who attend live</p>
                  <p className="font-black text-[#054a4f] mt-1.5 text-xl lg:text-2xl leading-tight">{content.offer}</p>
                </div>
                <div className="border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-[#054a4f]/30 p-5 lg:p-6 flex items-center sm:w-36 shrink-0">
                  <p className="text-xs font-black uppercase tracking-wide text-[#054a4f]/80 leading-snug">{content.offerNote || `Live · ${content.dateLabel} · ${content.timeLabel}`}</p>
                </div>
              </div>
              {/* ticket notches on the perforation (desktop) */}
              <span className="hidden sm:block absolute -top-2.5 right-36 translate-x-1/2 w-5 h-5 rounded-full bg-[#faf6ea]" />
              <span className="hidden sm:block absolute -bottom-2.5 right-36 translate-x-1/2 w-5 h-5 rounded-full bg-[#faf6ea]" />
            </div>
          )}
        </div>
      </Section>

      {/* Results — real, verified selections (same section used across the site) */}
      <AchieversSection />

      {/* Reviews — real student reviews (same section used across the site) */}
      <TestimonialsText />

      {/* Upcoming — only shown when a webinar is actually scheduled in admin */}
      {(content.upcoming?.length ?? 0) > 0 && (
      <Section kicker="Coming up">
        <H>Next on the schedule</H>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {content.upcoming!.map((u, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm">
              {u.tag && (
                <span className="inline-block text-[11px] font-black uppercase tracking-widest text-[#075d63] bg-[#075d63]/10 rounded-md px-2.5 py-1.5">{u.tag}</span>
              )}
              <p className="font-black text-slate-900 mt-3 leading-tight">{u.title}</p>
              {u.audience && <p className="text-sm text-slate-500 mt-0.5">{u.audience}</p>}
              <button onClick={scrollToFinder} className="mt-4 text-sm font-black text-[#054a4f] border border-slate-300 rounded-lg px-4 py-2 hover:bg-slate-50 transition-all">Remind me</button>
            </div>
          ))}
        </div>
      </Section>
      )}

      {/* Free resources */}
      <Section kicker="While you wait">
        <H>Start learning free today</H>
        <div className="mt-4 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-3">
          {FREE_RESOURCES.map((r) => (
            <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer" className="bg-[#054a4f] rounded-xl p-4 lg:p-5 flex items-center gap-3 hover:brightness-110 transition-all">
              <div className="flex-1"><p className="font-black text-white leading-tight">{r.label}</p><p className="text-xs text-white/50 mt-0.5">{r.sub}</p></div>
              <ArrowRight size={18} className="text-[#f2c537] shrink-0" />
            </a>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section>
        <H>Quick answers</H>
        {content.host.photo && (
          <div className="mt-3 flex items-center gap-3">
            <img src={content.host.photo} alt={content.host.name} className="w-11 h-11 rounded-full object-cover object-top shrink-0" />
            <p className="text-sm text-slate-500">Still unsure? <span className="font-bold text-slate-700">{content.host.name}</span> answers your questions live in the session.</p>
          </div>
        )}
        <div className="mt-4 space-y-2.5 lg:max-w-2xl">
          {[...FIXED_FAQS, ...(content.faqCustom ? [content.faqCustom] : [])].map((f) => (
            <div key={f.q} className="bg-white rounded-xl p-4 lg:p-5 shadow-sm">
              <p className="font-black text-slate-900">{f.q}</p>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Final CTA */}
      <section className="bg-[#054a4f]">
        <div className="max-w-2xl mx-auto px-5 py-10 lg:py-16 text-center">
          <h2 className="text-3xl lg:text-4xl font-black text-white leading-tight">Your seat is <span className="text-[#f2c537]">one minute</span> away.</h2>
          <p className="text-white/60 mt-3">{content.dateLabel} · {content.timeLabel} · {content.platform}</p>
          <button onClick={scrollToFinder} className="mt-6 w-full sm:w-auto sm:px-12 bg-[#f2c537] text-[#054a4f] font-black py-3.5 rounded-xl hover:brightness-105 transition-all">Save My Free Seat</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#04363a] px-5 py-6 text-center">
        <p className="text-xs text-white/40">Call 9027615394 or 6396293329 · www.gameacademy.in</p>
        <p className="text-[10px] text-white/25 mt-1">GAME Academy · The Winner&apos;s Choice</p>
      </footer>

      {/* Sticky CTA (mobile) */}
      {showSticky && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <div className="flex-1"><p className="text-[11px] font-bold text-slate-400 leading-none">Free · Live · {content.dateLabel}</p><p className="font-black text-slate-900 text-sm leading-tight mt-0.5">Save your free seat</p></div>
            <button onClick={scrollToFinder} className="bg-[#f2c537] text-[#054a4f] font-black text-sm px-5 py-3 rounded-xl shrink-0">Save My Free Seat</button>
          </div>
        </div>
      )}
    </div>
  );
}

const Pill = ({ children, gold }: { children: React.ReactNode; gold?: boolean }) => (
  <span className={`text-xs font-bold px-3 py-1.5 rounded-lg ${gold ? 'bg-[#f2c537] text-[#054a4f]' : 'bg-white/8 text-white/80 border border-white/10'}`}>{children}</span>
);

const Section = ({ children, kicker, dark }: { children: React.ReactNode; kicker?: string; dark?: boolean }) => (
  <section className={dark ? 'bg-[#054a4f]' : ''}>
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8 lg:py-12">
      {kicker && <p className={`text-[10px] font-black uppercase tracking-widest ${dark ? 'text-[#f2c537]' : 'text-[#075d63]'}`}>{kicker}</p>}
      {children}
    </div>
  </section>
);

const H = ({ children, dark }: { children: React.ReactNode; dark?: boolean }) => (
  <h2 className={`text-2xl lg:text-3xl font-black mt-1 leading-tight ${dark ? 'text-white' : 'text-slate-900'}`}>{children}</h2>
);
