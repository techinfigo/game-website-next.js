import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { getAdminDb } from '@/lib/firebase-admin';
import { getCorsHeaders } from '@/lib/cors';

const RATE_LIMIT = 5;            // max submissions
const RATE_WINDOW_MS = 60 * 1000; // per 60 seconds, per IP

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

// Per-IP rate limit backed by Firestore so it holds across serverless instances.
// IP is hashed, never stored in the clear. Returns true if the request is allowed.
async function allowRequest(db: ReturnType<typeof getAdminDb>, ip: string): Promise<boolean> {
  if (ip === 'unknown') return true; // don't block when we can't identify the caller
  const key = createHash('sha256').update(ip).digest('hex').slice(0, 32);
  const ref = db.collection('rateLimits').doc(key);
  try {
    return await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const now = Date.now();
      const data = snap.exists ? (snap.data() as { count?: number; windowStart?: number }) : null;
      if (!data || !data.windowStart || now - data.windowStart > RATE_WINDOW_MS) {
        tx.set(ref, { count: 1, windowStart: now });
        return true;
      }
      if ((data.count || 0) >= RATE_LIMIT) return false;
      tx.update(ref, { count: (data.count || 0) + 1 });
      return true;
    });
  } catch {
    return true; // fail open: never lose a real lead over a rate-limit error
  }
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(req.headers.get('origin')) });
}

export async function POST(req: NextRequest) {
  const res = await handlePOST(req);
  const headers = getCorsHeaders(req.headers.get('origin'));
  Object.entries(headers).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}

// Records a "Request a Call" submission so the team can call the person back.
// No login required. Stored in the callbackRequests collection, visible in admin.
async function handlePOST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: a hidden field real users never see. If it's filled, silently
  // accept (so the bot thinks it worked) but store nothing.
  if (String(body?.company || '').trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = String(body?.name || '').trim();
  const rawPhone = String(body?.phone || '').replace(/[\s-]/g, '').trim();
  const phone = rawPhone.replace(/^(\+?91)/, ''); // drop a leading +91 / 91
  const exam = String(body?.exam || '').trim().slice(0, 40);
  const message = String(body?.message || '').trim().slice(0, 1000);

  if (name.length < 2 || name.length > 60) {
    return NextResponse.json({ error: 'Please enter your name (2–60 characters).' }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: 'Please enter a valid 10-digit Indian mobile number.' }, { status: 400 });
  }

  try {
    const db = getAdminDb();

    if (!(await allowRequest(db, clientIp(req)))) {
      return NextResponse.json({ error: 'Too many requests. Please try again in a minute.' }, { status: 429 });
    }

    const nowIso = new Date().toISOString();
    const ref = await db.collection('callbackRequests').add({
      name, phone, exam, message,
      status: 'new',
      source: String(body?.source || 'website').slice(0, 40),
      createdAt: nowIso,
    });
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (e) {
    console.error('callback request error:', e);
    return NextResponse.json({ error: 'Could not submit right now. Please try again.' }, { status: 500 });
  }
}
