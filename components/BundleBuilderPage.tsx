'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Plus, Loader2, PartyPopper, Package } from 'lucide-react';
import { usePaidPdfs, type PaidPdf } from '@/hooks/usePaidPdfs';
import { useAuth } from '@/providers/AuthProvider';
import { loadFirebase } from '@/lib/loadFirebase';
import { computeBundlePricing, sortedTiers, type BundleConfig } from '@/lib/bundleConfig';

const EXAM_OPTIONS: { label: string; key: string }[] = [
  { label: 'All', key: 'ALL' },
  { label: 'GATE', key: 'GATE' },
  { label: 'ESE', key: 'ESE' },
  { label: 'SSC JE', key: 'SSC' },
  { label: 'RRB JE', key: 'RRB' },
];

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function BundleBuilderPage({ config }: { config: BundleConfig }) {
  const { pdfs, loading } = usePaidPdfs();
  const { isLoggedIn, user, openLogin } = useAuth();

  const tiers = sortedTiers(config.tiers);
  const topTier = tiers[tiers.length - 1];

  // Branch options from the data (e.g. Mechanical, Civil).
  const branches = useMemo(() => {
    const set = new Set<string>();
    pdfs.forEach((p) => p.branch && set.add(p.branch));
    return Array.from(set).sort();
  }, [pdfs]);

  const [branch, setBranch] = useState<string>('');
  const [exam, setExam] = useState<string>('ALL');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);

  // Default the branch once data arrives.
  React.useEffect(() => {
    if (!branch && branches.length) setBranch(branches[0]);
  }, [branches, branch]);

  const matchesExam = (p: PaidPdf) => {
    if (exam === 'ALL') return true;
    const tag = (p.examTag || '').toUpperCase();
    return tag.includes(exam);
  };
  const matchesBranch = (p: PaidPdf) => !branch || !p.branch || p.branch === branch;

  const visible = useMemo(
    () => pdfs.filter((p) => matchesBranch(p) && matchesExam(p)),
    [pdfs, branch, exam]
  );

  const priceOf = (id: string) => pdfs.find((p) => p.id === id)?.price || 0;
  const pricing = useMemo(
    () => computeBundlePricing(Array.from(selected).map(priceOf), tiers),
    [selected, pdfs, tiers]
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const selectAllShown = () => setSelected((prev) => { const n = new Set(prev); visible.forEach((p) => n.add(p.id)); return n; });
  const clearAll = () => setSelected(new Set());

  async function buy() {
    setMsg(null);
    if (selected.size === 0) { setMsg('Please add at least one PDF.'); return; }
    if (!isLoggedIn || !user) { openLogin(); return; }
    setBusy(true);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error('Could not load the payment window. Check your connection.');
      const idToken = await (user as any).getIdToken();
      const orderRes = await fetch('/api/payments/create-bundle-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, pdfIds: Array.from(selected) }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order?.error || 'Could not start the payment.');

      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'GAME Academy',
        image: 'https://www.gameacademy.in/game-logo-square.png',
        description: `Bundle of ${order.count} PDFs`,
        order_id: order.orderId,
        prefill: {
          name: (user as any).displayName || '',
          email: (user as any).email || '',
          contact: ((user as any).phoneNumber || '').replace('+91', ''),
        },
        theme: { color: '#075d63' },
        handler: async (resp: any) => {
          try {
            const vRes = await fetch('/api/payments/verify-bundle', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                idToken,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });
            const v = await vRes.json();
            if (!vRes.ok || !v.success) throw new Error(v?.error || 'Payment verification failed.');
            setDone(order.count);
            setSelected(new Set());
          } catch (e: any) {
            setMsg(e?.message || 'Payment verification failed. If money was deducted, contact support.');
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e: any) {
      setMsg(e?.message || 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  // ----- success screen -----
  if (done !== null) {
    return (
      <div className="min-h-[70vh] bg-[#eef2ef] flex items-center justify-center px-5 py-20">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-[#075d63]/10 text-[#075d63] flex items-center justify-center mx-auto mb-4"><PartyPopper size={30} /></div>
          <h1 className="text-2xl font-black text-[#0f2a2b] mb-2">Bundle unlocked!</h1>
          <p className="text-slate-500 mb-6">{done} PDFs have been added to your account. Open the portal to read them anytime.</p>
          <div className="flex flex-col gap-3">
            <a href="https://courses.gameacademy.in" target="_blank" rel="noopener noreferrer" className="bg-[#075d63] text-white font-black px-6 py-3.5 rounded-xl hover:bg-[#054a4f]">Go to my PDFs</a>
            <Link href="/resources" className="text-sm font-bold text-slate-500 hover:text-[#075d63]">Back to Resources</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!config.enabled) {
    return (
      <div className="min-h-[60vh] bg-[#eef2ef] flex items-center justify-center px-5 text-center">
        <div>
          <Package size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="font-bold text-slate-500">The bundle builder is coming soon.</p>
          <Link href="/resources" className="text-sm font-black text-[#075d63] hover:underline mt-3 inline-block">Back to Resources</Link>
        </div>
      </div>
    );
  }

  const unlockedPct = pricing.discountPct;

  return (
    <div className="bg-[#eef2ef] min-h-screen text-[#0f2a2b] font-sans pb-28">
      {/* Hero */}
      <section className="relative -mt-20 pt-36 pb-10 bg-gradient-to-br from-[#06403f] to-[#075d63] text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#f2c537]/10 rounded-full blur-[120px]" />
        <div className="max-w-[1180px] mx-auto px-5 md:px-8 relative z-10">
          <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm text-teal-100 hover:text-white mb-5"><ArrowLeft size={15} /> Back to Resources</Link>
          <div className="text-[11px] font-black uppercase tracking-[0.22em] text-[#f2c537] mb-2">Build your own bundle</div>
          <h1 className="text-3xl md:text-5xl font-black leading-tight mb-2">Pick your notes. <span className="text-[#f2c537]">Watch the price drop.</span></h1>
          <p className="text-slate-200 max-w-xl mb-6">Choose only the subjects you need. Every extra PDF lowers the price of all of them.</p>

          {/* discount ladder */}
          <div className="bg-black/20 border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="font-black text-sm">{unlockedPct > 0 ? `Best discount unlocked: ${unlockedPct}% off every PDF` : `Add ${tiers[0]?.minPdfs || 3} PDFs to unlock your first discount`}</span>
              <span className="text-[11px] font-bold text-[#f2c537]">{pricing.count} PDFs selected</span>
            </div>
            <div className="relative h-1.5 bg-white/15 rounded-full">
              <div className="absolute inset-y-0 left-0 bg-[#f2c537] rounded-full transition-all" style={{ width: `${topTier ? Math.min(100, (pricing.count / topTier.minPdfs) * 100) : 0}%` }} />
            </div>
            <div className="flex justify-between mt-3 gap-2">
              {tiers.map((t) => (
                <div key={t.minPdfs} className={`text-center flex-1 ${pricing.count >= t.minPdfs ? 'opacity-100' : 'opacity-50'}`}>
                  <div className={`text-sm font-black ${pricing.count >= t.minPdfs ? 'text-[#f2c537]' : 'text-white'}`}>{t.discountPct}% off</div>
                  <div className="text-[10px] text-slate-300">{t.minPdfs}{t === topTier ? '+' : ''} PDFs</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1180px] mx-auto px-5 md:px-8 pt-8 space-y-7">
        {/* Step 1: branch */}
        {branches.length > 0 && (
          <div>
            <StepLabel n={1} text="Your branch" />
            <div className="grid sm:grid-cols-2 gap-3 mt-3">
              {branches.map((b) => {
                const n = pdfs.filter((p) => p.branch === b).length;
                return (
                  <button key={b} onClick={() => setBranch(b)} className={`text-left rounded-2xl border p-5 transition-all ${branch === b ? 'border-[#075d63] bg-white ring-1 ring-[#075d63]' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <div className="font-black">{b}</div>
                    <div className="text-xs text-slate-500">{n} PDFs</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: exam */}
        <div>
          <StepLabel n={2} text="Your exam" />
          <div className="flex flex-wrap gap-2 mt-3">
            {EXAM_OPTIONS.map((o) => (
              <button key={o.key} onClick={() => setExam(o.key)} className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${exam === o.key ? 'bg-[#06403f] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}>{o.label}</button>
            ))}
          </div>
        </div>

        {/* Step 3: pick PDFs */}
        <div>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <StepLabel n={3} text="Pick your PDFs" />
            <div className="flex items-center gap-2 text-xs">
              <button onClick={selectAllShown} className="px-3 py-1.5 rounded-full border border-[#075d63]/30 text-[#075d63] font-bold hover:bg-[#075d63]/5">Select all {visible.length} shown</button>
              <button onClick={clearAll} className="px-3 py-1.5 rounded-full text-slate-400 font-bold hover:text-slate-600">Clear all</button>
              <span className="text-slate-400">{visible.length} PDFs shown</span>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400"><Loader2 className="animate-spin inline mr-2" size={18} /> Loading PDFs…</div>
          ) : visible.length === 0 ? (
            <div className="py-20 text-center text-slate-400">No PDFs for this branch/exam yet.</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              {visible.map((p) => {
                const on = selected.has(p.id);
                return (
                  <button key={p.id} onClick={() => toggle(p.id)} className={`text-left rounded-2xl border p-4 transition-all relative ${on ? 'border-[#f2c537] bg-[#06403f] text-white' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <div className={`absolute top-3 right-3 w-6 h-6 rounded-md flex items-center justify-center ${on ? 'bg-[#f2c537] text-[#06403f]' : 'border-2 border-slate-200'}`}>{on && <Check size={15} strokeWidth={3} />}</div>
                    <div className={`text-[9px] font-black uppercase tracking-widest mb-6 ${on ? 'text-[#f2c537]' : 'text-slate-400'}`}>{p.category || 'Revision Notes'}</div>
                    <div className="font-black leading-tight mb-3 pr-6 min-h-[2.5rem]">{p.title}</div>
                    {p.examTag && <div className={`text-[9px] font-bold uppercase ${on ? 'text-teal-200' : 'text-slate-400'} mb-3`}>{p.examTag}</div>}
                    <div className="flex items-center justify-between">
                      <span className="font-black">₹{p.price}</span>
                      <span className={`text-xs font-bold ${on ? 'text-[#f2c537]' : 'text-slate-400'}`}>{on ? 'Added' : 'Tap to add'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky total bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-[#06403f] text-white border-t border-white/10">
        <div className="max-w-[1180px] mx-auto px-5 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-black text-sm">{pricing.count} PDFs selected</div>
            {pricing.count > 0 && <div className="text-[11px] text-teal-200 truncate">₹{pricing.perPdf} per PDF{pricing.discountPct > 0 ? ` instead of ₹${Math.round(pricing.subtotal / pricing.count)}` : ''}</div>}
            {msg && <div className="text-[11px] text-red-300 mt-0.5">{msg}</div>}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              {pricing.discountAmount > 0 && <div className="text-[11px] text-teal-200"><span className="line-through">₹{pricing.subtotal.toLocaleString('en-IN')}</span> · you save ₹{pricing.discountAmount.toLocaleString('en-IN')}</div>}
              <div className="text-xl font-black leading-none">₹{pricing.total.toLocaleString('en-IN')}</div>
            </div>
            <button onClick={buy} disabled={busy || pricing.count === 0} className="bg-[#f2c537] text-[#06403f] font-black px-6 py-3 rounded-full hover:brightness-105 disabled:opacity-50 flex items-center gap-2">
              {busy ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />} {isLoggedIn ? 'Buy bundle' : 'Login & buy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepLabel({ n, text }: { n: number; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-6 h-6 rounded-full bg-[#06403f] text-white text-xs font-black flex items-center justify-center">{n}</span>
      <span className="font-black">{text}</span>
    </div>
  );
}
