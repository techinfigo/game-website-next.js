// Server-side loader for the bundle discount config.
// Admin stores it in examPageContent/bundle-config; we read it with the Admin
// SDK and merge over the built-in defaults so a missing doc never breaks pricing.
// Import ONLY from server components / API routes.

import { getAdminDb } from './firebase-admin';
import { DEFAULT_BUNDLE_CONFIG, sortedTiers, type BundleConfig, type BundleTier } from './bundleConfig';

const COLLECTION = 'examPageContent';
export const BUNDLE_DOC_ID = 'bundle-config';

export async function getBundleConfig(): Promise<BundleConfig> {
  try {
    const snap = await getAdminDb().collection(COLLECTION).doc(BUNDLE_DOC_ID).get();
    if (snap.exists) {
      const d = snap.data() as Record<string, unknown>;
      const tiers = Array.isArray(d.tiers) && d.tiers.length
        ? sortedTiers(d.tiers as BundleTier[])
        : DEFAULT_BUNDLE_CONFIG.tiers;
      return {
        enabled: d.enabled !== false,
        tiers,
      };
    }
  } catch (err) {
    console.warn('[bundleConfig] falling back to default:', err);
  }
  return DEFAULT_BUNDLE_CONFIG;
}
