import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Returns the pdf ids the logged-in student already owns, so the UI can mark
// them as owned and keep bundle pricing in step with what the server charges.
export async function POST(req: Request) {
  try {
    const { idToken } = (await req.json().catch(() => ({}))) || {};
    if (!idToken) return NextResponse.json({ ids: [] });

    let uid: string;
    try {
      uid = (await getAdminAuth().verifyIdToken(idToken)).uid;
    } catch {
      return NextResponse.json({ ids: [] });
    }

    const snap = await getAdminDb().collection('purchases').where('uid', '==', uid).get();
    const ids = Array.from(new Set(snap.docs.map((d) => (d.data() as any).pdfId).filter(Boolean)));
    return NextResponse.json({ ids });
  } catch {
    return NextResponse.json({ ids: [] });
  }
}
