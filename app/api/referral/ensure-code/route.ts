import { NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase-admin';
import { ensureReferralCode } from '@/lib/referral';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Returns the logged-in student's own referral code (creating it on first call).
export async function POST(req: Request) {
  try {
    const { idToken } = (await req.json().catch(() => ({}))) || {};
    if (!idToken) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

    let uid: string;
    try {
      uid = (await getAdminAuth().verifyIdToken(idToken)).uid;
    } catch {
      return NextResponse.json({ error: 'Invalid session.' }, { status: 401 });
    }

    const code = await ensureReferralCode(uid);
    return NextResponse.json({ code });
  } catch (e: any) {
    return NextResponse.json({ error: 'Could not load referral code.' }, { status: 500 });
  }
}
