'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useResources, Resource } from '@/hooks/useResources';
import { usePaidPdfs } from '@/hooks/usePaidPdfs';
import { useAuth } from '@/providers/AuthProvider';
import { loadFirebase } from '@/lib/loadFirebase';
import { computeBundlePricing, sortedTiers, DEFAULT_BUNDLE_CONFIG, type BundleConfig } from '@/lib/bundleConfig';
import {
  BookOpen, FileText, Video, PenTool, Sparkles, Layout,
  ArrowRight, Download, Search, SlidersHorizontal,
  X, ShoppingBag, Layers, PlayCircle, RotateCcw, Package,
  Check, Plus, Loader2, PartyPopper
} from 'lucide-react';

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

// Canonical resource-type labels (approved design).
const CANON_TYPES = ['Revision Notes', 'Lecture Notes', 'Formula Sheets', 'Question Banks', 'PYQ Booklets', 'Videos'] as const;
// Standard engineering branches, shown in the branch filter even before any
// resource is tagged, so the filter is always available. Admin-tagged branches
// are merged in on top of these.
const CANON_BRANCHES = ['Mechanical', 'Civil', 'Electrical', 'Electronics', 'Computer Science'] as const;
// Common subjects, shown in the subject filter even before any resource is
// tagged, so the filter is always available. Admin-tagged subjects merge in.
// Subjects grouped by stream so the filter dropdown is organised (not a long flat list).
// Must match the admin's PDF Store groups (src/admin/PdfStore.tsx).
const SUBJECT_GROUPS: { group: string; items: string[] }[] = [
  { group: 'Mechanical', items: [
    'Engineering Mechanics', 'Strength of Materials', 'Fluid Mechanics', 'Fluid Machinery',
    'Thermodynamics', 'Basic Thermodynamics', 'Applied Thermodynamics', 'Heat Transfer',
    'Theory of Machines', 'Machine Design', 'Manufacturing Engineering', 'Material Science',
  ] },
  { group: 'Civil', items: [
    'Structural Analysis', 'RCC & Steel Structures', 'Geotechnical Engineering',
    'Environmental Engineering', 'Transportation Engineering', 'Surveying', 'Hydrology',
    'Building Materials and Construction', 'Irrigation Engineering', 'Open Channel Flow',
    'Estimation & Costing', 'CPM & PERT',
  ] },
  { group: 'General', items: [
    'Engineering Mathematics', 'General Aptitude', 'Quant Aptitude',
  ] },
];
const CANON_SUBJECTS = SUBJECT_GROUPS.flatMap((g) => g.items);

// Classify any resource into a canonical type label.
function rtypeOf(typeStr?: string, category?: string, explicit?: string): string {
  const e = (explicit || '').trim().toLowerCase();
  if (e) {
    const hit = CANON_TYPES.find((c) => c.toLowerCase() === e || c.toLowerCase().startsWith(e));
    if (hit) return hit;
  }
  const t = `${typeStr || ''} ${category || ''} ${explicit || ''}`.toLowerCase();
  if (t.includes('video')) return 'Videos';
  if (t.includes('formula')) return 'Formula Sheets';
  if (t.includes('pyq') || t.includes('previous year') || t.includes('paper')) return 'PYQ Booklets';
  if (t.includes('lecture')) return 'Lecture Notes';
  if (t.includes('question') || t.includes('qbank') || t.includes('practice')) return 'Question Banks';
  if (t.includes('note') || t.includes('revision') || t.includes('strategy') || t.includes('roadmap')) return 'Revision Notes';
  return 'PDF';
}

function iconForType(rtype: string) {
  switch (rtype) {
    case 'Videos': return Video;
    case 'Formula Sheets': return PenTool;
    case 'PYQ Booklets': return BookOpen;
    case 'Question Banks': return Layout;
    default: return FileText;
  }
}

// Format a price. Accepts number or string; a bare number gets a ₹ prefix.
function formatPrice(p?: string | number): string {
  if (p === undefined || p === null || p === '') return '';
  const s = String(p).trim();
  if (!s) return '';
  if (/^\d/.test(s)) return `₹${s}`;
  return s;
}

// Normalise a single tag so near-duplicates collapse to one label, e.g.
// "RRB-JE" -> "RRB JE", "SSC-JE" -> "SSC JE", and stray double spaces go away.
function normTag(x: string): string {
  return x
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b([A-Za-z]+)-([A-Za-z]+)\b/g, '$1 $2');
}

// Split a tag string like "GATE / Mechanical / SOM" or "GATE, ESE" into parts.
function splitTags(s?: string): string[] {
  return (s || '').split(/[,/|]/).map((x) => normTag(x)).filter(Boolean);
}

// Unified catalogue item used by the grid.
interface Item {
  id: string;
  kind: 'free' | 'paid';
  title: string;
  description: string;
  category: string;
  image?: string;
  priceNum: number;       // 0 for free
  priceLabel: string;     // "FREE" or "₹199"
  exam: string;           // first exam tag, for the Exam filter
  examTags: string[];     // all tags for chips
  branch: string;
  subject: string;
  rtype: string;          // primary category, used for the card's icon/label
  categories: string[];   // every content category this item belongs to (for filtering)
  openLink: string;       // free: the file/link; paid: buy link (portal for now)
  previewLink: string;    // paid: preview/buy link
}

const ChevronDown = () => (
  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
  </svg>
);

const KnowledgePitaraPage: React.FC<{ bundleConfig?: BundleConfig }> = ({ bundleConfig = DEFAULT_BUNDLE_CONFIG }) => {
  const { resources, loading: freeLoading } = useResources();
  const { pdfs: paidPdfs, loading: paidLoading } = usePaidPdfs();
  const loading = freeLoading || paidLoading;

  // ---- Bundle selection (same logic as the dedicated bundle builder) ----
  const { isLoggedIn, user, openLogin } = useAuth();
  const tiers = sortedTiers(bundleConfig.tiers);
  const topTier = tiers[tiers.length - 1];
  const [selected, setSelected] = useState<Set<string>>(new Set()); // real pdf ids
  const [ownedIds, setOwnedIds] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [bundleMsg, setBundleMsg] = useState<string | null>(null);
  const [bundleDone, setBundleDone] = useState<number | null>(null);

  // Which PDFs the student already owns — so we don't let them add (and charge
  // for) a PDF they already have. Keeps the bar in step with what's charged.
  useEffect(() => {
    if (!isLoggedIn || !user) { setOwnedIds(new Set()); return; }
    let active = true;
    (async () => {
      try {
        const { auth } = await loadFirebase();
        const current = auth.currentUser;
        if (!current) return;
        const idToken = await current.getIdToken();
        const res = await fetch('/api/my-pdf-ids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        });
        const data = await res.json().catch(() => ({}));
        if (active && Array.isArray(data?.ids)) {
          setOwnedIds(new Set(data.ids));
          setSelected((prev) => { const n = new Set(prev); data.ids.forEach((id: string) => n.delete(id)); return n; });
        }
      } catch (_) {}
    })();
    return () => { active = false; };
  }, [isLoggedIn, user]);

  const priceById = useMemo(() => {
    const m = new Map<string, number>();
    paidPdfs.forEach((p) => m.set(p.id, p.price || 0));
    return m;
  }, [paidPdfs]);
  const pricing = useMemo(
    () => computeBundlePricing(Array.from(selected).map((id) => priceById.get(id) || 0), tiers),
    [selected, priceById, tiers]
  );
  const toggleSelect = (realId: string) => {
    if (ownedIds.has(realId)) return;
    setSelected((prev) => { const n = new Set(prev); n.has(realId) ? n.delete(realId) : n.add(realId); return n; });
  };
  const clearBundle = () => setSelected(new Set());

  async function buyBundle() {
    setBundleMsg(null);
    if (selected.size === 0) { setBundleMsg('Please add at least one PDF.'); return; }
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
            clearBundle();
            const qs = new URLSearchParams({
              item: `Bundle of ${order.count} PDF${order.count > 1 ? 's' : ''}`,
              label: 'PDF Bundle',
              amount: String(order.total ?? ''),
              order: order.orderId || '',
              paid: 'Razorpay',
              name: ((user as any)?.displayName || '').split(' ')[0] || '',
            });
            window.location.href = `/thank-you?${qs.toString()}`;
            return;
          } catch (e: any) {
            setBundleMsg(e?.message || 'Payment verification failed. If money was deducted, contact support.');
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e: any) {
      setBundleMsg(e?.message || 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  // ---- Filter state (persisted in the URL) ----
  const [q, setQ] = useState('');
  const [access, setAccess] = useState<'all' | 'free' | 'paid'>('all');
  // One content category at a time on the site ('all' = All PDFs). A resource
  // can belong to several categories (set in admin); it shows under any of them.
  const [rtype, setRtype] = useState('all');
  const [exam, setExam] = useState('all');
  const [branch, setBranch] = useState('all');
  const [subject, setSubject] = useState('all');
  const [sort, setSort] = useState<'recommended' | 'priceLow' | 'priceHigh'>('recommended');
  const [visible, setVisible] = useState(9);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Read filters from the URL once, on mount.
  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get('q')) setQ(p.get('q') as string);
      if (p.get('access')) setAccess(p.get('access') as any);
      if (p.get('type')) setRtype((p.get('type') as string).split(',')[0].trim() || 'all');
      if (p.get('exam')) setExam(p.get('exam') as string);
      if (p.get('branch')) setBranch(p.get('branch') as string);
      if (p.get('subject')) setSubject(p.get('subject') as string);
    } catch { /* ignore */ }
  }, []);

  // Keep the URL in step with the filters (shareable, back-button friendly).
  useEffect(() => {
    try {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      if (access !== 'all') p.set('access', access);
      if (rtype !== 'all') p.set('type', rtype);
      if (exam !== 'all') p.set('exam', exam);
      if (branch !== 'all') p.set('branch', branch);
      if (subject !== 'all') p.set('subject', subject);
      const qs = p.toString();
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    } catch { /* ignore */ }
  }, [q, access, rtype, exam, branch, subject]);

  // ---- Build the unified item list ----
  const items: Item[] = useMemo(() => {
    const free: Item[] = resources
      .filter((r: Resource) => r.resourceKind !== 'paid')
      .map((r) => {
        const examTags = splitTags(r.examTag);
        return {
          id: `res-${r.id}`,
          kind: 'free' as const,
          title: r.title,
          description: r.description,
          category: r.category || '',
          image: r.image,
          priceNum: 0,
          priceLabel: 'FREE',
          exam: examTags[0] || '',
          examTags,
          branch: r.branch || '',
          subject: r.subject || '',
          rtype: (r.contentCategories && r.contentCategories.length ? r.contentCategories[0] : rtypeOf(r.type, r.category)),
          categories: (r.contentCategories && r.contentCategories.length ? r.contentCategories : [rtypeOf(r.type, r.category)]),
          openLink: r.fileOrLink || '',
          previewLink: r.fileOrLink || '',
        };
      });

    const paid: Item[] = paidPdfs.map((p) => {
      const examTags = splitTags(p.examTag);
      return {
        id: `pdf-${p.id}`,
        kind: 'paid' as const,
        title: p.title,
        description: p.description,
        category: p.category || 'Premium PDF',
        image: p.thumbnailUrl,
        priceNum: p.price || 0,
        priceLabel: formatPrice(p.price) || 'Paid',
        exam: examTags[0] || '',
        examTags,
        branch: p.branch || '',
        subject: p.subject || '',
        rtype: (p.contentCategories && p.contentCategories.length ? p.contentCategories[0] : rtypeOf(p.resourceType, p.category, p.resourceType)),
        categories: (p.contentCategories && p.contentCategories.length ? p.contentCategories : [rtypeOf(p.resourceType, p.category, p.resourceType)]),
        // Paid items open the on-site product/preview page (Phase 2).
        openLink: `/resources/${p.id}`,
        previewLink: `/resources/${p.id}`,
      };
    });

    return [...paid, ...free];
  }, [resources, paidPdfs]);

  // ---- Derive filter options from real inventory ----
  const examOptions = useMemo(
    () => Array.from(new Set(items.flatMap((i) => i.examTags))).sort(),
    [items]
  );
  const branchOptions = useMemo(
    () => Array.from(new Set([...CANON_BRANCHES, ...items.map((i) => i.branch).filter(Boolean)])),
    [items]
  );
  // Grouped subjects for the dropdown: the canonical groups, plus any extra
  // subjects found on resources that aren't in a group, under "Other".
  const subjectGroups = useMemo(() => {
    const canon = new Set<string>(CANON_SUBJECTS);
    const extras = Array.from(new Set(items.map((i) => i.subject).filter(Boolean))).filter((s) => !canon.has(s as string)) as string[];
    return extras.length ? [...SUBJECT_GROUPS, { group: 'Other', items: extras }] : SUBJECT_GROUPS;
  }, [items]);
  // Popular exams (quick picks) — a preferred order, kept to the ones we
  // actually have resources for, so no quick pick leads to an empty result.
  const popularExams = useMemo(() => {
    const pref = ['GATE', 'ESE', 'SSC JE', 'RRB JE', 'PSUs', 'JE', 'AE'];
    return pref.filter((p) => examOptions.some((e) => e.toLowerCase() === p.toLowerCase())).slice(0, 6);
  }, [examOptions]);
  const counts = useMemo(() => ({
    free: items.filter((i) => i.kind === 'free').length,
    paid: items.filter((i) => i.kind === 'paid').length,
  }), [items]);
  // Show the full, proper category set at all times (not only the types that
  // currently have content). As resources get tagged in admin, each tab fills.
  const typeTabs = useMemo(() => ['All PDFs', ...CANON_TYPES], []);

  // ---- Apply filters ----
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = items.filter((i) => {
      if (access !== 'all' && i.kind !== access) return false;
      if (rtype !== 'all' && !i.categories.includes(rtype)) return false;
      if (exam !== 'all' && !i.examTags.some((t) => t.toLowerCase() === exam.toLowerCase())) return false;
      if (branch !== 'all' && i.branch.toLowerCase() !== branch.toLowerCase()) return false;
      if (subject !== 'all' && i.subject.toLowerCase() !== subject.toLowerCase()) return false;
      if (needle) {
        const hay = `${i.title} ${i.description} ${i.category} ${i.examTags.join(' ')} ${i.branch} ${i.subject}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    if (sort === 'priceLow') list = [...list].sort((a, b) => a.priceNum - b.priceNum);
    if (sort === 'priceHigh') list = [...list].sort((a, b) => b.priceNum - a.priceNum);
    return list;
  }, [items, q, access, rtype, exam, branch, subject, sort]);

  const shown = filtered.slice(0, visible);

  const activeChips = [
    exam !== 'all' && { key: 'exam', label: exam, clear: () => setExam('all') },
    branch !== 'all' && { key: 'branch', label: branch, clear: () => setBranch('all') },
    subject !== 'all' && { key: 'subject', label: subject, clear: () => setSubject('all') },
    rtype !== 'all' && { key: 'type', label: rtype, clear: () => setRtype('all') },
    access !== 'all' && { key: 'access', label: access === 'free' ? 'Free' : 'Paid', clear: () => setAccess('all') },
    q.trim() && { key: 'q', label: `“${q.trim()}”`, clear: () => setQ('') },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const resetAll = () => {
    setQ(''); setAccess('all'); setRtype('all'); setExam('all'); setBranch('all'); setSubject('all');
  };

  // A reusable <select> dropdown. Pass `groups` to render organised optgroups.
  const Dropdown = ({ label, value, onChange, options, groups, allLabel }: {
    label: string; value: string; onChange: (v: string) => void; options?: string[];
    groups?: { group: string; items: string[] }[]; allLabel: string;
  }) => (
    <div>
      <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="w-full appearance-none bg-white border border-slate-200 rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-bold text-slate-700 shadow-sm cursor-pointer hover:border-[#075d63]/50 focus:outline-none focus:border-[#075d63] focus:ring-2 focus:ring-[#075d63]/10 transition-all"
        >
          <option value="all">{allLabel}</option>
          {groups
            ? groups.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.items.map((o) => <option key={o} value={o}>{o}</option>)}
                </optgroup>
              ))
            : (options || []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown />
      </div>
    </div>
  );

  const FiltersBody = (
    <div className="space-y-4">
      <Dropdown label="Examination" value={exam} onChange={setExam} options={examOptions} allLabel="All examinations" />
      <Dropdown label="Engineering branch" value={branch} onChange={setBranch} options={branchOptions} allLabel="All branches" />
      <Dropdown label="Subject" value={subject} onChange={setSubject} groups={subjectGroups} allLabel="All subjects" />
      <div>
        <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Access</label>
        <div className="grid grid-cols-1 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(['all', 'free', 'paid'] as const).map((a) => (
            <button
              key={a}
              onClick={() => setAccess(a)}
              className={`py-2 rounded-lg text-xs font-black capitalize transition-all ${access === a ? 'bg-white shadow text-[#075d63]' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {a === 'all' ? 'All' : a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-[#f3f7f5] font-sans text-slate-900 ${selected.size > 0 ? 'pb-28' : ''}`}>
      {/* ===== Hero ===== */}
      <section className="relative pt-28 md:pt-36 pb-20 md:pb-24 overflow-hidden bg-gradient-to-br from-slate-900 via-[#0f172a] to-slate-900 text-white">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-[#075d63]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#f2c537]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-6 md:px-10 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-6">
                <Sparkles size={14} className="text-[#f2c537]" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#f2c537]">Free + Premium Study PDFs</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-black mb-4 leading-[1.05] tracking-tight">
                Your next revision.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0ea5a5] via-teal-400 to-[#f2c537]">
                  Made simpler.
                </span>
              </h1>

              <p className="text-slate-300 text-base md:text-lg mb-7 leading-relaxed max-w-xl">
                Notes, formula sheets and question banks for GATE, ESE and JE exams. Find your subject, preview the PDF, then download or buy — all on this website.
              </p>

              {/* Mentor trust intro */}
              <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 max-w-md backdrop-blur-md">
                <img
                  src="/gaurav-sir.webp"
                  alt="Gaurav Babu Sir"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover object-top border border-white/20 shrink-0"
                />
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#f2c537] mb-0.5">Curated by your mentor</div>
                  <div className="font-black text-white leading-tight">Gaurav Babu Sir</div>
                  <div className="text-xs text-slate-300">Founder &amp; Mentor, GAME Academy · 14+ yrs</div>
                </div>
              </div>
            </motion.div>

            {/* Study your way */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.15 }}
              className="hidden lg:block bg-white/5 border border-white/10 rounded-[2rem] p-7 backdrop-blur-md"
            >
              <div className="text-[11px] font-black uppercase tracking-[0.3em] text-[#f2c537] mb-5">Study your way</div>
              {[
                { icon: RotateCcw, t: 'Revise', d: 'Concise notes + formula sheets' },
                { icon: PenTool, t: 'Practise', d: 'Subject-wise PDF question banks' },
                { icon: Download, t: 'Access', d: 'Download or buy on the website' },
              ].map((s) => (
                <div key={s.t} className="flex items-start gap-4 py-3 border-t border-white/10 first:border-t-0">
                  <div className="w-10 h-10 rounded-xl bg-[#075d63]/30 text-teal-300 flex items-center justify-center shrink-0"><s.icon size={18} /></div>
                  <div>
                    <div className="font-black text-white">{s.t}</div>
                    <div className="text-sm text-slate-400">{s.d}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== Catalogue ===== */}
      <section className="px-4 sm:px-6 md:px-10 lg:px-12 pt-8 md:pt-10 pb-12 md:pb-16 relative z-20 -mt-10 md:-mt-14 bg-[#f3f7f5] rounded-t-[2.5rem] md:rounded-t-[3rem]">
        <div className="max-w-[1280px] mx-auto">
          {/* Resource-type tabs */}
          <div className="mb-6">
            <h2 className="text-lg md:text-xl font-black text-slate-900 mb-3">Find your study material</h2>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
              {typeTabs.map((t) => {
                const val = t === 'All PDFs' ? 'all' : t;
                const active = rtype === val;
                return (
                  <button
                    key={t}
                    onClick={() => { setRtype(val); setVisible(9); }}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold border transition-all ${
                      active ? 'bg-[#075d63] text-white border-[#075d63] shadow' : 'bg-white text-slate-600 border-slate-200 hover:border-[#075d63]/40'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid lg:grid-cols-[240px_1fr] gap-6">
            {/* Filter sidebar (desktop) */}
            <aside className="hidden lg:block">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-24 flex flex-col lg:min-h-[620px]">
                <div className="flex items-center justify-between mb-5">
                  <span className="font-black text-slate-900 flex items-center gap-2"><SlidersHorizontal size={16} className="text-[#075d63]" /> Filters</span>
                  <button onClick={resetAll} className="text-xs font-bold text-slate-400 hover:text-[#075d63] flex items-center gap-1"><RotateCcw size={12} /> Reset</button>
                </div>
                {FiltersBody}

                {/* Popular quick picks — puts the panel's spare height to work */}
                {popularExams.length > 0 && (
                  <div className="mt-6">
                    <label className="block text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Popular</label>
                    <div className="flex flex-wrap gap-1.5">
                      {popularExams.map((ex) => {
                        const on = exam.toLowerCase() === ex.toLowerCase();
                        return (
                          <button
                            key={ex}
                            onClick={() => { setExam(on ? 'all' : ex); setVisible(9); }}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${on ? 'bg-[#075d63] text-white border-[#075d63] shadow' : 'bg-white text-slate-600 border-slate-200 hover:border-[#075d63]/40'}`}
                          >
                            {ex}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Library at a glance */}
                <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="flex items-center gap-1.5 text-[#075d63]"><span className="w-2 h-2 rounded-full bg-[#075d63]" /> {counts.free} Free</span>
                    <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2 h-2 rounded-full bg-[#f2c537]" /> {counts.paid} Premium</span>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-100">
                  <div className="rounded-xl bg-[#075d63]/5 border border-[#075d63]/15 p-4">
                    <p className="text-xs font-bold text-slate-600 mb-2">Looking for live mock tests?</p>
                    <Link href="/test-series" className="w-full inline-flex items-center justify-center gap-1.5 bg-[#075d63] text-white text-sm font-black rounded-lg px-4 py-2.5 hover:bg-[#054a4f] transition-all">
                      Explore Test Series <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </aside>

            {/* Results */}
            <div>
              {/* Results header */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  {/* Mobile filter button */}
                  <button
                    onClick={() => setSheetOpen(true)}
                    className="lg:hidden inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 shadow-sm"
                  >
                    <SlidersHorizontal size={15} /> Filters{activeChips.length ? ` (${activeChips.length})` : ''}
                  </button>
                  <p className="text-sm font-bold text-slate-500">
                    {loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'resource' : 'resources'}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {/* Compact search, beside the sort control */}
                  <div className="relative flex-1 sm:flex-none sm:w-56">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={q}
                      onChange={(e) => { setQ(e.target.value); setVisible(9); }}
                      placeholder="Search resources"
                      aria-label="Search resources"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 shadow-sm placeholder:text-slate-400 focus:outline-none focus:border-[#075d63]"
                    />
                  </div>
                  <div className="relative shrink-0">
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as any)}
                      aria-label="Sort resources"
                      className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-sm font-bold text-slate-700 shadow-sm cursor-pointer focus:outline-none focus:border-[#075d63]"
                    >
                      <option value="recommended">Sort: Recommended</option>
                      <option value="priceLow">Price: Low to High</option>
                      <option value="priceHigh">Price: High to Low</option>
                    </select>
                    <ChevronDown />
                  </div>
                </div>
              </div>

              {/* Active filter chips */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  {activeChips.map((c) => (
                    <button key={c.key} onClick={c.clear} className="inline-flex items-center gap-1.5 bg-[#075d63]/10 text-[#075d63] text-xs font-black px-3 py-1.5 rounded-full hover:bg-[#075d63]/20">
                      {c.label} <X size={12} />
                    </button>
                  ))}
                  <button onClick={resetAll} className="text-xs font-bold text-slate-400 hover:text-[#075d63] underline ml-1">Clear all filters</button>
                </div>
              )}

              {/* Grid / states */}
              {loading ? (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                      <div className="aspect-[4/3] bg-slate-100" />
                      <div className="p-5 space-y-3">
                        <div className="h-3 bg-slate-100 rounded w-1/3" />
                        <div className="h-4 bg-slate-100 rounded w-2/3" />
                        <div className="h-8 bg-slate-100 rounded w-full mt-4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                    <BookOpen size={28} className="text-slate-300" />
                  </div>
                  <p className="font-black text-slate-900">No matching PDFs</p>
                  <p className="text-sm text-slate-500 mt-1">Try clearing a filter.</p>
                  <button onClick={resetAll} className="mt-4 inline-flex items-center gap-2 bg-[#075d63] text-white text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-[#054a4f]">
                    <RotateCcw size={14} /> Clear filters
                  </button>
                </div>
              ) : (
                <>
                  <div id="pick-pdfs" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {shown.map((item, i) => {
                      const realId = item.id.replace('pdf-', '');
                      return (
                        <Card
                          key={item.id}
                          item={item}
                          index={i}
                          isSelected={item.kind === 'paid' && selected.has(realId)}
                          isOwned={item.kind === 'paid' && ownedIds.has(realId)}
                          onToggleSelect={() => toggleSelect(realId)}
                        />
                      );
                    })}
                  </div>

                  {visible < filtered.length && (
                    <div className="flex justify-center mt-10">
                      <button
                        onClick={() => setVisible((v) => v + 9)}
                        className="inline-flex items-center gap-2 bg-white border-2 border-[#075d63] text-[#075d63] font-black px-6 py-3 rounded-xl hover:bg-[#075d63] hover:text-white transition-all"
                      >
                        Load more resources <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ===== Bundles ===== */}
          <div className="mt-14 bg-gradient-to-br from-[#075d63] to-teal-800 rounded-[2rem] p-8 md:p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#f2c537]/10 rounded-full blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-[#f2c537] mb-2">
                  <Package size={14} /> Resource Bundles
                </div>
                <h3 className="text-2xl md:text-3xl font-black mb-2">Build your own bundle. Watch the price drop.</h3>
                <p className="text-teal-100 max-w-lg">Tap “Add to bundle” on any PDFs below — the more you add, the bigger the discount on every PDF.</p>
              </div>
              <a href="#pick-pdfs" className="shrink-0 inline-flex items-center gap-2 bg-[#f2c537] text-black font-black px-6 py-3.5 rounded-xl hover:brightness-105 transition-all">
                <Layers size={18} /> Pick your PDFs
              </a>
            </div>
          </div>

          {/* ===== Cross links ===== */}
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 hover:border-[#075d63]/40 hover:shadow-md transition-all">
              <span className="flex items-center gap-3 font-black text-slate-900"><PlayCircle className="text-[#075d63]" size={22} /> Need classes?</span>
              <Link href="/courses" className="shrink-0 inline-flex items-center gap-1.5 bg-[#075d63] text-white text-sm font-black rounded-xl px-5 py-2.5 hover:bg-[#054a4f] transition-all">
                Explore More <ArrowRight size={16} />
              </Link>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4 hover:border-[#075d63]/40 hover:shadow-md transition-all">
              <span className="flex items-center gap-3 font-black text-slate-900"><PenTool className="text-[#075d63]" size={22} /> Need mock tests?</span>
              <Link href="/test-series" className="shrink-0 inline-flex items-center gap-1.5 bg-[#075d63] text-white text-sm font-black rounded-xl px-5 py-2.5 hover:bg-[#054a4f] transition-all">
                Explore Test Series <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Mobile filter bottom sheet ===== */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSheetOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-black text-slate-900 text-lg">Filters</span>
              <button onClick={() => setSheetOpen(false)} className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center"><X size={18} /></button>
            </div>
            {FiltersBody}
            <div className="flex gap-3 mt-6">
              <button onClick={resetAll} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-600">Reset</button>
              <button onClick={() => setSheetOpen(false)} className="flex-1 py-3 rounded-xl bg-[#075d63] text-white font-black">Apply filters</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Sticky bundle bar (shows once at least one PDF is added) ===== */}
      {selected.size > 0 && bundleDone === null && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#06403f] text-white border-t border-white/10">
          <div className="max-w-[1180px] mx-auto px-5 md:px-8 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-black text-sm">{pricing.count} PDF{pricing.count > 1 ? 's' : ''} in bundle{pricing.discountPct > 0 ? ` · ${pricing.discountPct}% off` : ''}</div>
              {pricing.count > 0 && (
                <div className="text-[11px] text-teal-200 truncate">
                  ₹{pricing.perPdf} per PDF
                  {pricing.nextTier ? ` · add ${pricing.nextTier.minPdfs - pricing.count} more for ${pricing.nextTier.discountPct}% off` : ''}
                </div>
              )}
              {bundleMsg && <div className="text-[11px] text-red-300 mt-0.5">{bundleMsg}</div>}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button onClick={clearBundle} className="hidden sm:inline text-[11px] font-bold text-teal-200 hover:text-white underline">Clear</button>
              <div className="text-right">
                {pricing.discountAmount > 0 && <div className="text-[11px] text-teal-200"><span className="line-through">₹{pricing.subtotal.toLocaleString('en-IN')}</span> · save ₹{pricing.discountAmount.toLocaleString('en-IN')}</div>}
                <div className="text-xl font-black leading-none">₹{pricing.total.toLocaleString('en-IN')}</div>
              </div>
              <button onClick={buyBundle} disabled={busy} className="bg-[#f2c537] text-[#06403f] font-black px-5 sm:px-6 py-3 rounded-full hover:brightness-105 disabled:opacity-50 flex items-center gap-2">
                {busy ? <Loader2 className="animate-spin" size={16} /> : <ShoppingBag size={16} />} {isLoggedIn ? 'Buy bundle' : 'Login & buy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Bundle success ===== */}
      {bundleDone !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5" onClick={() => setBundleDone(null)}>
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 rounded-full bg-[#075d63]/10 text-[#075d63] flex items-center justify-center mx-auto mb-4"><PartyPopper size={30} /></div>
            <h2 className="text-2xl font-black text-[#0f2a2b] mb-2">Bundle unlocked!</h2>
            <p className="text-slate-500 mb-6">{bundleDone} PDFs have been added to your account. Open the portal to read them anytime.</p>
            <div className="flex flex-col gap-3">
              <a href="https://courses.gameacademy.in" target="_blank" rel="noopener noreferrer" className="bg-[#075d63] text-white font-black px-6 py-3.5 rounded-xl hover:bg-[#054a4f]">Go to my PDFs</a>
              <button onClick={() => setBundleDone(null)} className="text-sm font-bold text-slate-500 hover:text-[#075d63]">Keep browsing</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ---- Resource card ----
function Card({ item, index, isSelected = false, isOwned = false, onToggleSelect }: { item: Item; index: number; isSelected?: boolean; isOwned?: boolean; onToggleSelect?: () => void }) {
  const isPaid = item.kind === 'paid';
  const Icon = iconForType(item.rtype);
  const open = (url: string) => { if (url) window.open(url, '_blank', 'noopener,noreferrer'); };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3) }}
      className={`group bg-white rounded-2xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden ${isSelected ? 'border-[#f2c537] ring-2 ring-[#f2c537]' : 'border-slate-200'}`}
    >
      {/* Cover */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {item.image ? (
          <img src={item.image} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#075d63] to-teal-700 text-white/90 gap-2 p-4 text-center">
            <Icon size={40} strokeWidth={1.5} />
            <span className="text-xs font-black uppercase tracking-wider opacity-90 line-clamp-2">{item.title}</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {isPaid
            ? <span className="bg-[#f2c537] text-black text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow">{item.priceLabel}</span>
            : <span className="bg-white/95 text-[#075d63] text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow">Free</span>}
        </div>
        <div className="absolute top-3 right-3">
          <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur flex items-center gap-1">
            <Icon size={11} /> {item.rtype === 'PDF' ? 'PDF' : item.rtype}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-grow">
        {(item.exam || item.branch) && (
          <div className="text-[10px] font-black text-[#075d63] uppercase tracking-widest mb-1.5">
            {[item.exam, item.branch].filter(Boolean).join(' / ')}
          </div>
        )}
        <h3 className="text-base font-extrabold text-slate-900 leading-snug mb-2 line-clamp-2 group-hover:text-[#075d63] transition-colors">{item.title}</h3>
        {item.description && <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-3">{item.description}</p>}

        {item.examTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.examTags.slice(0, 3).map((t, k) => (
              <span key={k} className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">{t}</span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-dashed border-slate-200 space-y-2">
          {isPaid ? (
            isOwned ? (
              <div className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-black rounded-xl px-3 py-3 bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check size={15} /> Already owned
              </div>
            ) : (
            <>
              <button
                onClick={onToggleSelect}
                className={`w-full inline-flex items-center justify-center gap-1.5 text-sm font-black rounded-xl px-3 py-3 transition-all ${isSelected ? 'bg-[#06403f] text-white' : 'bg-[#f2c537] text-black hover:brightness-105'}`}
              >
                {isSelected ? <><Check size={15} /> Added to bundle</> : <><Plus size={15} /> Add to bundle</>}
              </button>
              <Link href={item.openLink} className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white text-sm font-black rounded-xl px-3 py-3 hover:bg-slate-800 transition-all">
                <ShoppingBag size={15} /> View &amp; Buy single
              </Link>
            </>
            )
          ) : (
            <button onClick={() => open(item.openLink)} className="w-full inline-flex items-center justify-center gap-1.5 bg-[#075d63] text-white text-sm font-black rounded-xl px-3 py-3 hover:bg-[#f2c537] hover:text-black transition-all">
              <Download size={15} /> Download Free
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default KnowledgePitaraPage;
