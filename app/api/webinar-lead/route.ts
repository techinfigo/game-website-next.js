import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Saves a webinar "Exam Fit Finder" sign-up to the `webinarLeads` collection
// via the Admin SDK (works regardless of client Firestore rules).
//
// The finder calls this on every step (year / branch / exam / final submit) with
// the same leadId, so the team can see where students drop off. Only the final
// step requires name + WhatsApp. No payment or booking is implied.

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

export async function POST(req: NextRequest) {
  let body: any = {};
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const leadId = str(body.leadId, 60);
  const step = str(body.step, 20); // 'year' | 'branch' | 'exam' | 'submit'
  if (!leadId || !step) {
    return NextResponse.json({ error: 'Missing leadId or step.' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const data: Record<string, unknown> = {
    webinarSlug: str(body.webinarSlug, 80),
    webinarTitle: str(body.webinarTitle, 120),
    year: str(body.year, 40),
    branch: str(body.branch, 40),
    targetExam: str(body.targetExam, 40),
    lastStep: step,
    updatedAt: nowIso,
    // Ad source — captured from UTM params on the landing URL.
    utmSource: str(body.utmSource, 80),
    utmMedium: str(body.utmMedium, 80),
    utmCampaign: str(body.utmCampaign, 120),
  };

  if (step === 'submit') {
    const name = str(body.name, 80);
    const whatsapp = str(body.whatsapp, 20).replace(/\D/g, '');
    if (name.length < 2 || whatsapp.length < 10) {
      return NextResponse.json({ error: 'Please enter your name and a valid WhatsApp number.' }, { status: 400 });
    }
    data.name = name;
    data.whatsapp = whatsapp;
    data.completed = true;
    data.completedAt = nowIso;
  }

  try {
    const ref = getAdminDb().collection('webinarLeads').doc(leadId);
    const snap = await ref.get();
    if (!snap.exists) data.createdAt = nowIso;
    await ref.set(data, { merge: true });
    return NextResponse.json({ ok: true, id: leadId });
  } catch (e) {
    console.error('webinar-lead save error:', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
