// Server-side loader for the admin-editable Test Series landing page.
//
// The admin "Test Series Page" screen stores one document in the
// `examPageContent` collection (the collection the admin client is allowed to
// write to under the deployed Firestore rules) under the id `page__test-series`.
// We read it here with the Admin SDK and merge it OVER the built-in default so
// a missing/empty document never breaks the page.
//
// IMPORTANT: import this ONLY from server components, never from a
// "use client" component.

import { getAdminDb } from './firebase-admin';
import { DEFAULT_TEST_SERIES, type TestSeriesContent } from './testSeriesContent';

const COLLECTION = 'examPageContent';
export const TEST_SERIES_DOC_ID = 'page__test-series';

function isMeaningful(v: unknown): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

// Merge a stored document over the built-in default. For each key, a
// meaningful stored value wins; otherwise the default is kept. This is a
// shallow merge (arrays/objects are replaced wholesale), which is what we want:
// when the admin edits a section, they submit the whole array for it.
function merge(base: TestSeriesContent, stored: Record<string, unknown> | null): TestSeriesContent {
  if (!stored) return base;
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(base) as (keyof TestSeriesContent)[]) {
    const sv = (stored as Record<string, unknown>)[k];
    if (isMeaningful(sv)) out[k] = sv;
  }
  return out as unknown as TestSeriesContent;
}

export async function getTestSeriesContent(): Promise<TestSeriesContent> {
  let stored: Record<string, unknown> | null = null;
  try {
    const snap = await getAdminDb().collection(COLLECTION).doc(TEST_SERIES_DOC_ID).get();
    if (snap.exists) stored = (snap.data() as Record<string, unknown>) ?? null;
  } catch (err) {
    console.warn('[testSeriesContent] falling back to default:', err);
  }
  return merge(DEFAULT_TEST_SERIES, stored);
}
