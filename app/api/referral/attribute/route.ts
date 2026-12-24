import { NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase-admin';
import { attributeReferral } from '@/lib/referral';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Called once after a new student signs up, with the referral code they arrived
// with. Records the referral and rewards both sides. Idempotent & best-effort.
export async function POST(req: Request) {
  try {
    const { idToken, refCode } = (await req.json().catch(() => ({}))) || {};
    if (!idToken || !refCode) {
      return NextResponse.json({ success: false }, { status: 200 });
    }

    let token;
    try {
      token = await getAdminAuth().verifyIdToken(idToken);
    } catch {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    // Pull the student's name/phone/email from their auth record for the record.
    let info: { name?: string; phone?: string; email?: string } = {};
    try {
      const u = await getAdminAuth().getUser(token.uid);
      info = { name: u.displayName || '', phone: u.phoneNumber || '', email: u.email || '' };
    } catch {}

    const result = await attributeReferral(token.uid, String(refCode), info);
    return NextResponse.json(result, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
