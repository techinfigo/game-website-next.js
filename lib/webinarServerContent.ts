// Server-side loader for admin-editable webinar landing-page content.
//
// The admin "Webinars" screen stores each webinar in the `examPageContent`
// collection under the id `webinar__<slug>` (that collection is the one the
// admin client is allowed to write to under the deployed Firestore rules).
// We read it here with the Admin SDK (bypasses rules) and merge it OVER the
// built-in default for that slug, so:
//   - an empty / missing document never breaks the page (falls back to default),
//   - a webinar that has no built-in default (one the client created in admin)
//     renders purely from the stored document.
//
// IMPORTANT: import this ONLY from server components (app/webinar/[slug]/page.tsx),
// never from a "use client" component.

import { getAdminDb } from './firebase-admin';
import { getWebinar, type WebinarContent } from './webinarContent';

const COLLECTION = 'examPageContent';
export const WEBINAR_DOC_PREFIX = 'webinar__';

// Optional blocks: when the stored doc exists, the client's empty value is
// honoured (so they can hide the block), instead of falling back to the default.
const OPTIONAL_KEYS = new Set<keyof WebinarContent>([
  'video',
  'offer',
  'offerNote',
  'results',
  'reviews',
  'upcoming',
  'joinUrl',
  'faqCustom',
  'whoForQuestion',
  'whoForBullets',
  'compareTabs',
]);

function isMeaningful(v: unknown): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

// Merge a stored document over the built-in default.
function mergeWebinar(base: WebinarContent | null, stored: Record<string, unknown> | null): WebinarContent | null {
  if (!stored) return base;
  if (!base) return stored as unknown as WebinarContent;

  const out: Record<string, unknown> = { ...base };
  const keys = new Set<string>([...Object.keys(base), ...Object.keys(stored)]);
  for (const k of keys) {
    const sv = (stored as Record<string, unknown>)[k];
    if (isMeaningful(sv)) {
      out[k] = sv;
    } else if (OPTIONAL_KEYS.has(k as keyof WebinarContent)) {
      // Client intentionally cleared an optional block → let it hide.
      out[k] = sv;
    }
    // else: keep the base (default) value for required fields.
  }
  return out as unknown as WebinarContent;
}

/**
 * Fetch the live content for a webinar slug: the admin-stored document merged
 * over the built-in default. Returns null only when there is neither a stored
 * document nor a built-in default (→ the page should 404).
 */
export async function getWebinarContent(slug: string): Promise<WebinarContent | null> {
  const base = getWebinar(slug);
  let stored: Record<string, unknown> | null = null;
  try {
    const snap = await getAdminDb().collection(COLLECTION).doc(WEBINAR_DOC_PREFIX + slug).get();
    if (snap.exists) stored = (snap.data() as Record<string, unknown>) ?? null;
  } catch (err) {
    console.warn(`[webinarContent] falling back to default for "${slug}":`, err);
  }
  const merged = mergeWebinar(base, stored);
  if (merged && !merged.slug) merged.slug = slug;
  return merged;
}
