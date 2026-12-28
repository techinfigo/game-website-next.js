'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import type { WebinarContent } from '@/lib/webinarContent';

export interface AdmitData {
  name: string;
  whatsapp: string;
  year: string;
  branch: string;
  targetExam: string;
  seatNo: string;
}

export default function ExamFitFinder({
  content,
  onComplete,
}: {
  content: WebinarContent;
  onComplete: (d: AdmitData) => void;
}) {
  const [step, setStep] = useState(0); // 0 year, 1 branch, 2 exam, 3 form
  const [ans, setAns] = useState({ year: '', branch: '', targetExam: '' });
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const leadId = useRef<string>('');
  const utm = useRef<{ source: string; medium: string; campaign: string }>({ source: '', medium: '', campaign: '' });

  useEffect(() => {
    try {
      leadId.current = (crypto as any).randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
      const p = new URLSearchParams(window.location.search);
      utm.current = { source: p.get('utm_source') || '', medium: p.get('utm_medium') || '', campaign: p.get('utm_campaign') || '' };
    } catch { /* ignore */ }
  }, []);

  // Save each tap so the team can see where students drop off.
  const track = (stepName: string, extra: Record<string, unknown> = {}) => {
    try {
      fetch('/api/webinar-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          leadId: leadId.current, step: stepName,
          webinarSlug: content.slug, webinarTitle: `${content.headline1} ${content.headline2}`.trim(),
          year: ans.year, branch: ans.branch, targetExam: ans.targetExam,
          utmSource: utm.current.source, utmMedium: utm.current.medium, utmCampaign: utm.current.campaign,
          ...extra,
        }),
      }).catch(() => {});
    } catch { /* ignore */ }
  };

  const pick = (field: 'year' | 'branch' | 'targetExam', value: string, next: number, stepName: string) => {
    const merged = { ...ans, [field]: value };
    setAns(merged);
    try {
      fetch('/api/webinar-lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({
          leadId: leadId.current, step: stepName, webinarSlug: content.slug,
          webinarTitle: `${content.headline1} ${content.headline2}`.trim(),
          year: merged.year, branch: merged.branch, targetExam: merged.targetExam,
          utmSource: utm.current.source, utmMedium: utm.current.medium, utmCampaign: utm.current.campaign,
        }),
      }).catch(() => {});
    } catch { /* ignore */ }
    setStep(next);
  };

  // "What are you aiming for?" allows picking more than one exam.
  const selectedExams = useMemo(
    () => (ans.targetExam ? ans.targetExam.split(', ').filter(Boolean) : []),
    [ans.targetExam]
  );
  const toggleExam = (value: string) => {
    setAns((prev) => {
      const cur = prev.targetExam ? prev.targetExam.split(', ').filter(Boolean) : [];
      const next = cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value];
      return { ...prev, targetExam: next.join(', ') };
    });
  };
  const confirmExams = () => {
    if (!selectedExams.length) return;
    pick('targetExam', selectedExams.join(', '), 3, 'exam');
  };

  const submit = async () => {
    setError('');
    const digits = whatsapp.replace(/\D/g, '');
    if (name.trim().length < 2) { setError('Please enter your name.'); return; }
    if (digits.length !== 10) { setError('Please enter a valid 10-digit WhatsApp number.'); return; }
    setSubmitting(true);
    const seatNo = 'GA-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    try {
      await fetch('/api/webinar-lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: leadId.current, step: 'submit', webinarSlug: content.slug,
          webinarTitle: `${content.headline1} ${content.headline2}`.trim(),
          year: ans.year, branch: ans.branch, targetExam: ans.targetExam,
          name: name.trim(), whatsapp: digits,
          utmSource: utm.current.source, utmMedium: utm.current.medium, utmCampaign: utm.current.campaign,
        }),
      });
      onComplete({ name: name.trim(), whatsapp: digits, year: ans.year, branch: ans.branch, targetExam: ans.targetExam, seatNo });
    } catch {
      setError('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  const progress = useMemo(() => [0, 1, 2].map((i) => i <= step), [step]);
  const chip = (active: boolean) =>
    `w-full text-center font-bold text-sm rounded-xl py-3 px-2 border transition-all ${
      active ? 'bg-[#f2c537] border-[#f2c537] text-[#054a4f]' : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-400'
    }`;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-xl shadow-black/20">
      {/* Header + progress */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-black uppercase tracking-widest bg-[#f2c537] text-[#054a4f] px-2.5 py-1 rounded">Exam Fit Finder</span>
        <span className="text-xs font-bold text-slate-400">{step < 3 ? `Question ${step + 1} of 3` : 'Last step'}</span>
      </div>
      <div className="flex gap-1.5 mb-5">
        {progress.map((on, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${on ? 'bg-[#054a4f]' : 'bg-slate-200'}`} />)}
      </div>

      {step === 0 && (
        <>
          <h3 className="text-xl font-black text-slate-900 mb-3">Which year are you in?</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {content.yearChips.map((y) => <button key={y} className={chip(false)} onClick={() => pick('year', y, 1, 'year')}>{y}</button>)}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h3 className="text-xl font-black text-slate-900 mb-3">What is your branch?</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {content.branchChips.map((b) => <button key={b} className={chip(false)} onClick={() => pick('branch', b, 2, 'branch')}>{b}</button>)}
          </div>
          <button onClick={() => setStep(0)} className="mt-3 text-sm font-bold text-[#075d63] underline">Back</button>
        </>
      )}

      {step === 2 && (
        <>
          <h3 className="text-xl font-black text-slate-900 mb-1">{content.q3Question}</h3>
          <p className="text-xs font-bold text-slate-400 mb-3">You can pick more than one.</p>
          <div className="grid grid-cols-2 gap-2.5">
            {content.q3Chips.map((e) => <button key={e} className={chip(selectedExams.includes(e))} onClick={() => toggleExam(e)}>{e}</button>)}
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button onClick={() => setStep(1)} className="text-sm font-bold text-[#075d63] underline">Back</button>
            <button
              onClick={confirmExams}
              disabled={!selectedExams.length}
              className="ml-auto bg-[#f2c537] text-[#054a4f] font-black text-sm py-2.5 px-6 rounded-xl hover:brightness-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          {/* Profile summary */}
          <div className="bg-[#faf6ea] rounded-xl p-4 mb-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Your profile</p>
            <p className="font-black text-slate-900 mt-1">{[ans.year, ans.branch, ans.targetExam].filter(Boolean).join(' · ')}</p>
            <p className="text-sm text-slate-500 mt-1">{content.profileLine}</p>
            <button onClick={() => setStep(0)} className="text-sm font-bold text-[#075d63] underline mt-1">Change answers</button>
          </div>

          <h3 className="text-xl font-black text-slate-900 mb-4">Where should we send your seat?</h3>
          <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-1.5">Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-[#075d63]" />

          <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mt-4 mb-1.5">WhatsApp number</label>
          <div className="flex gap-2">
            <span className="bg-slate-100 border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-black text-slate-500">+91</span>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="10-digit number"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-3 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-[#075d63]" />
          </div>

          {error && <p className="text-sm font-bold text-red-500 mt-3">{error}</p>}

          <button onClick={submit} disabled={submitting}
            className="w-full mt-5 bg-[#f2c537] text-[#054a4f] font-black py-3.5 rounded-xl hover:brightness-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            {submitting ? <><Loader2 size={17} className="animate-spin" /> Saving…</> : <>Save My Free Seat <ChevronRight size={17} /></>}
          </button>
          <p className="text-xs text-slate-400 text-center mt-3">Your admit card and joining link come on WhatsApp. No payment.</p>
        </>
      )}

      {step < 3 && <p className="text-xs text-slate-400 mt-4">Three taps, no typing. Takes about 20 seconds.</p>}
    </div>
  );
}
