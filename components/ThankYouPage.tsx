'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, FileText, Smartphone, ArrowRight, MessageCircle } from 'lucide-react';
import { goToPortal } from '@/lib/portalHandoff';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const ThankYouPage: React.FC = () => {
  const params = useSearchParams();
  const settings = useSiteSettings();

  const item = params.get('item') || 'Your purchase';
  const label = params.get('label') || 'PDF Purchase';
  const amountRaw = Number(params.get('amount') || 0);
  const amount = amountRaw > 0 ? `₹${amountRaw.toLocaleString('en-IN')}` : '';
  const orderId = params.get('order') || '';
  const paid = params.get('paid') || 'Online';
  const name = params.get('name') || '';
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const waChat = settings.whatsappChat || 'https://wa.me/919027615394';
  const waNumber = '+91 90276 15394';
  const appLink = settings.androidAppLink || '#';

  const Step = ({ n, text, done }: { n: number; text: string; done?: boolean }) => (
    <div className="flex items-center gap-2 shrink-0">
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${done ? 'bg-[#10b981] text-white' : 'bg-[#f2c537] text-[#054a4f]'}`}>
        {done ? <Check size={13} /> : n}
      </span>
      <span className={`text-xs md:text-sm font-bold ${done ? 'text-slate-700' : 'text-slate-900'}`}>{text}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3efe4] font-sans text-slate-900">
      {/* Header */}
      <header className="bg-[#0f1115] text-white">
        <div className="max-w-[1180px] mx-auto px-5 md:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#f2c537] text-black font-black flex items-center justify-center text-sm">G</span>
            <span className="font-black">GAME Academy</span>
          </div>
          <a href={waChat} target="_blank" rel="noopener noreferrer" className="text-xs md:text-sm text-slate-300 hover:text-white">Need help? WhatsApp {waNumber}</a>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-4 md:px-8 pb-16">
        {/* Success card */}
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)] -mt-6 md:mt-8 p-6 md:p-10 relative">
          {/* Steps */}
          <div className="flex items-center justify-center gap-3 md:gap-6 flex-wrap mb-8">
            <Step n={1} text="Order confirmed" done />
            <span className="hidden md:block w-10 h-px bg-slate-200" />
            <Step n={2} text="Access unlocked" done />
            <span className="hidden md:block w-10 h-px bg-slate-200" />
            <Step n={3} text="Start learning" />
          </div>

          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[#10b981]/15 text-[#10b981] flex items-center justify-center mx-auto mb-4"><Check size={32} /></div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">Payment successful</h1>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">Thank you{name ? `, ${name}` : ''}. Your {label.toLowerCase().includes('bundle') ? 'PDFs are' : 'PDF is'} ready in <strong>My Downloads</strong>.</p>
          </div>

          {/* Order summary */}
          <div className="mt-7 bg-[#f7f3e8] rounded-2xl p-5 md:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">{label}</p>
                <p className="text-lg font-black text-slate-900 mt-0.5 break-words">{item}</p>
              </div>
              {amount && <p className="text-2xl font-black text-slate-900 shrink-0">{amount}</p>}
            </div>
            <div className="border-t border-dashed border-slate-300 mt-4 pt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-500">
              {orderId && <span>Order ID <strong className="text-slate-700">{orderId}</strong></span>}
              <span>Date <strong className="text-slate-700">{today}</strong></span>
              <span>Paid by <strong className="text-slate-700">{paid}</strong></span>
            </div>
          </div>

          {/* Where to first */}
          <p className="text-center text-[11px] font-black uppercase tracking-widest text-slate-400 mt-8 mb-4">Where to first?</p>
          <div className="grid md:grid-cols-2 gap-4">
            {/* Recommended: My Downloads */}
            <div className="relative rounded-2xl border-2 border-[#f2c537] p-5 bg-white">
              <span className="absolute -top-3 left-5 bg-[#f2c537] text-black text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">Recommended for you</span>
              <div className="w-10 h-10 rounded-xl bg-[#f2c537]/20 text-[#7a5b00] flex items-center justify-center mb-3"><FileText size={18} /></div>
              <h3 className="font-black text-lg">PDFs & free material</h3>
              <p className="text-sm text-slate-500 mt-1 mb-4">Your paid notes and question banks are in My Downloads, with free study material too.</p>
              <button onClick={() => goToPortal('/purchases')} className="w-full inline-flex items-center justify-center gap-2 bg-[#f2c537] text-black font-black py-3 rounded-xl hover:brightness-105 transition-all">Go to My Downloads <ArrowRight size={16} /></button>
              <Link href="/resources?access=free" className="block text-center text-sm font-bold text-slate-700 underline mt-3">Browse free study material</Link>
            </div>
            {/* Secondary: GAMELive App */}
            <div className="rounded-2xl border border-slate-200 p-5 bg-white">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3"><Smartphone size={18} /></div>
              <h3 className="font-black text-lg">GAMELive App</h3>
              <p className="text-sm text-slate-500 mt-1 mb-4">Your courses, live classes, test series and results, all in one place.</p>
              <a href={appLink} target="_blank" rel="noopener noreferrer" className="w-full inline-flex items-center justify-center gap-2 bg-[#0f1115] text-white font-black py-3 rounded-xl hover:bg-slate-800 transition-all">Open GAMELive App <ArrowRight size={16} /></a>
              <a href={appLink} target="_blank" rel="noopener noreferrer" className="block text-center text-sm font-bold text-slate-700 underline mt-3">Download the app</a>
            </div>
          </div>

          {/* Login note */}
          <div className="mt-5 bg-[#fdf6dd] border border-[#f2c537]/40 rounded-2xl p-4 flex items-start gap-3">
            <Smartphone size={16} className="text-[#7a5b00] mt-0.5 shrink-0" />
            <p className="text-sm text-[#5c4600]"><strong>Log in with the same mobile number you used to pay.</strong> That is how your purchase appears in your account.</p>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">Something missing? <a href={waChat} target="_blank" rel="noopener noreferrer" className="font-black text-slate-800 underline">WhatsApp us{orderId ? ' with your order ID' : ''}</a></p>
        </div>

        {/* Free for every student */}
        <div className="mt-12">
          <h2 className="text-2xl font-black">Free for every student</h2>
          <p className="text-slate-500 mb-5">No payment needed. Use them while you settle in.</p>
          <div className="grid sm:grid-cols-3 gap-4">
            <Link href="/test-series" className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
              <h3 className="font-black">Free mock test</h3>
              <p className="text-sm text-slate-500 mt-1">Check your level before you start.</p>
            </Link>
            <a href={appLink} target="_blank" rel="noopener noreferrer" className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
              <h3 className="font-black">Free demo lectures</h3>
              <p className="text-sm text-slate-500 mt-1">Watch Gaurav Sir teach, in the app.</p>
            </a>
            <a href={settings.whatsappChannel || '#'} target="_blank" rel="noopener noreferrer" className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
              <h3 className="font-black flex items-center gap-1.5"><MessageCircle size={15} className="text-[#25D366]" /> WhatsApp channel</h3>
              <p className="text-sm text-slate-500 mt-1">Tip cards and updates, daily.</p>
            </a>
          </div>
        </div>
      </main>

      <footer className="bg-[#0f1115] text-slate-400 text-xs">
        <div className="max-w-[1180px] mx-auto px-5 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-2">
          <span>GAME Academy · gameacademy.in · Enquiry {waNumber}</span>
          <span>By Gaurav Babu Sir, 14+ years of teaching</span>
        </div>
      </footer>
    </div>
  );
};

export default ThankYouPage;
