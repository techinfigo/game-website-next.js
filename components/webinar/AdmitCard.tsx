'use client';

import React from 'react';
import { CalendarPlus, MessageCircle } from 'lucide-react';
import type { WebinarContent } from '@/lib/webinarContent';
import type { AdmitData } from './ExamFitFinder';

function gcalLink(c: WebinarContent) {
  const start = new Date(c.dateTimeISO);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const text = encodeURIComponent(`${c.headline1} ${c.headline2}`.trim());
  const details = encodeURIComponent(`${c.promise}\n\nJoin on ${c.platform}. The link comes on WhatsApp.`);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${fmt(start)}/${fmt(end)}&details=${details}`;
}

const Logo = () => (
  <div className="flex items-center gap-2">
    <span className="w-8 h-8 rounded-lg bg-black flex items-center justify-center text-[#e8b93a] font-black">G</span>
    <span className="leading-none"><span className="block text-base font-black text-white">G<span className="text-[#e8b93a]">A</span>ME</span><span className="block text-[6px] font-black tracking-[0.25em] text-white/50 mt-0.5">THE WINNER&apos;S CHOICE</span></span>
  </div>
);

export default function AdmitCard({ content, admit }: { content: WebinarContent; admit: AdmitData }) {
  const shareHref = `https://wa.me/?text=${encodeURIComponent(`I just booked my free seat for "${content.headline1} ${content.headline2}" with GAME Academy. Book yours: ${typeof window !== 'undefined' ? window.location.href : ''}`)}`;

  return (
    <div className="bg-[#faf6ea] min-h-screen">
      {/* Top bar */}
      <div className="bg-[#0f2e29]">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 py-4 flex items-center justify-between">
          <Logo />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#e8b93a] border border-[#e8b93a]/40 rounded-full px-3 py-1">Free · Live</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-5 lg:px-8 py-7 lg:py-12">
        <div className="lg:text-center">
          <h1 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight">You&apos;re in, <span className="text-[#0f3a33]">{admit.name}</span>.</h1>
          <p className="text-slate-500 mt-2 lg:text-lg">Here is your admit card. Screenshot it, keep it safe, and report 10 minutes early.</p>
        </div>

        <div className="mt-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start space-y-6 lg:space-y-0">
        {/* Admit card */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#0f2e29] px-5 py-3.5 flex items-center justify-between">
            <Logo />
            <span className="text-[10px] font-black uppercase tracking-widest text-white/70">Admit Card</span>
          </div>
          <div className="bg-[#e8b93a] px-5 py-2"><p className="text-xs font-black uppercase tracking-wide text-[#0f2e29]">{content.headline1} {content.headline2}</p></div>
          <div className="p-5">
            <div className="flex justify-between gap-4">
              <div className="space-y-3 flex-1">
                <Row label="Candidate" value={admit.name} />
                <Row label="Seat no." value={admit.seatNo} />
                <Row label="For" value={content.admitFor} />
              </div>
              <div className="shrink-0 text-center">
                {content.host.photo
                  ? <img src={content.host.photo} alt="" className="w-20 h-24 object-cover rounded-lg" />
                  : <div className="w-20 h-24 rounded-lg bg-[#0f2e29] flex items-center justify-center text-[#e8b93a] font-black text-2xl">G</div>}
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mt-1">Host</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Row label="Date" value={content.dateLabel} />
              <Row label="Session starts" value={content.timeLabel} />
              <Row label="Report by" value={content.reportByLabel} />
              <Row label="Centre" value={content.platform} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-5 mb-2">Instructions to candidates</p>
            <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
              <li>Keep a pen and notebook ready.</li>
              <li>Join 10 minutes early.</li>
              <li>Note your questions. The last section is a live Q&amp;A.</li>
              <li>Keep WhatsApp notifications on.</li>
            </ol>
            <div className="border-t border-dashed border-slate-300 mt-5 pt-4 flex items-end justify-between">
              <div className="flex gap-[2px] items-end h-9">
                {Array.from({ length: 34 }).map((_, i) => <span key={i} className="bg-slate-900" style={{ width: i % 3 === 0 ? 3 : 1.5, height: '100%' }} />)}
              </div>
              <div className="text-right"><p className="font-black text-slate-800 italic">{content.host.name.replace(' Sir', '')}</p><p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Signature of host</p></div>
            </div>
          </div>
        </div>

        {/* Right column on desktop */}
        <div className="space-y-6">
        {/* Joining link */}
        <div className="bg-[#0f2e29] rounded-2xl p-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#e8b93a] mb-2">Your joining link</p>
          <div className="border-2 border-dashed border-[#e8b93a]/50 rounded-xl py-3 text-center text-white font-bold">GAME Live App / YouTube Live</div>
          <p className="text-sm text-white/60 mt-3">Tap the link at the session time. We send the same link on WhatsApp.</p>
          <a href={gcalLink(content)} target="_blank" rel="noopener noreferrer" className="mt-4 w-full bg-[#e8b93a] text-[#0f2e29] font-black py-3 rounded-xl flex items-center justify-center gap-2 hover:brightness-105 transition-all"><CalendarPlus size={17} /> Add to my calendar</a>
        </div>

        {/* Refer a friend */}
        <div className="bg-[#e8b93a] rounded-2xl p-5">
          <h3 className="text-xl font-black text-[#0f2e29]">Preparing with a friend? Send them a seat.</h3>
          <p className="text-sm text-[#0f2e29]/80 mt-1.5">Share the page on WhatsApp. More friends, more fun in the live Q&amp;A.</p>
          <a href={shareHref} target="_blank" rel="noopener noreferrer" className="mt-4 w-full bg-[#0f2e29] text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 hover:brightness-125 transition-all"><MessageCircle size={17} /> Share on WhatsApp</a>
        </div>

        {/* Reminders */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">We will remind you on WhatsApp</p>
          <div className="divide-y divide-slate-100">
            {[['Now', 'Your admit card is saved'], ['1 day before', 'Reminder, with what to prepare'], ['1 hour before', 'Reminder to get ready'], ['10 min before', 'Joining link, tap to enter']].map(([w, t]) => (
              <div key={w} className="flex gap-4 py-2.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#0f3a33] w-24 shrink-0 pt-0.5">{w}</span>
                <span className="text-sm font-bold text-slate-700">{t}</span>
              </div>
            ))}
          </div>
        </div>
        </div>{/* /right column */}
        </div>{/* /grid */}

        <p className="text-center text-xs text-slate-400 pt-8">Call 9027615394 or 6396293329 · www.gameacademy.in</p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{label}</p><p className="text-sm font-black text-slate-900 leading-tight mt-0.5">{value}</p></div>;
}
