// Shared config + math for the "Build Your Own Bundle" PDF builder.
//
// The admin edits these tiers (Firestore examPageContent/bundle-config); the
// website reads them server-side and merges over these defaults. The discount
// is volume based: the more PDFs a student adds, the higher the % off ALL of
// them. The authoritative price is always computed on the server at checkout.

export interface BundleTier {
  minPdfs: number;    // from this many selected PDFs...
  discountPct: number; // ...this % comes off every PDF
}

export interface BundleConfig {
  enabled: boolean;
  tiers: BundleTier[];
}

export const DEFAULT_BUNDLE_CONFIG: BundleConfig = {
  enabled: true,
  tiers: [
    { minPdfs: 3, discountPct: 10 },
    { minPdfs: 5, discountPct: 20 },
    { minPdfs: 8, discountPct: 25 },
    { minPdfs: 12, discountPct: 30 },
  ],
};

// Tiers sorted ascending by threshold.
export function sortedTiers(tiers: BundleTier[]): BundleTier[] {
  return [...(tiers || [])]
    .filter((t) => Number(t?.minPdfs) > 0 && Number(t?.discountPct) >= 0)
    .sort((a, b) => a.minPdfs - b.minPdfs);
}

// The % discount that applies for a given number of selected PDFs.
export function discountForCount(count: number, tiers: BundleTier[]): number {
  let pct = 0;
  for (const t of sortedTiers(tiers)) {
    if (count >= t.minPdfs) pct = t.discountPct;
  }
  return pct;
}

export interface BundlePricing {
  count: number;
  subtotal: number;      // full price of all selected PDFs
  discountPct: number;   // applied %
  discountAmount: number; // rupees saved
  total: number;         // payable
  perPdf: number;        // payable / count (0 when none)
  nextTier?: BundleTier; // the next tier the student can still unlock
}

// Compute the full pricing breakdown from a list of per-PDF prices.
export function computeBundlePricing(prices: number[], tiers: BundleTier[]): BundlePricing {
  const clean = (prices || []).map((p) => Number(p) || 0).filter((p) => p > 0);
  const count = clean.length;
  const subtotal = clean.reduce((s, p) => s + p, 0);
  const discountPct = discountForCount(count, tiers);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const total = subtotal - discountAmount;
  const nextTier = sortedTiers(tiers).find((t) => count < t.minPdfs);
  return {
    count,
    subtotal,
    discountPct,
    discountAmount,
    total,
    perPdf: count ? Math.round(total / count) : 0,
    nextTier,
  };
}
