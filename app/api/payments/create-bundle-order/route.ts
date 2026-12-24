import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin';
import { getCorsHeaders } from '@/lib/cors';
import { getRazorpayCreds } from '@/lib/razorpay';
import { getBundleConfig } from '@/lib/bundleServerContent';
import { computeBundlePricing } from '@/lib/bundleConfig';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(req.headers.get('origin')) });
}

export async function POST(req: NextRequest) {
  const res = await handlePOST(req);
  const headers = getCorsHeaders(req.headers.get('origin'));
  Object.entries(headers).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}

// Creates ONE Razorpay order for a bundle of PDFs. Prices and the volume
// discount are computed on the server (never trusted from the client). Already
// owned PDFs are dropped. The order's notes carry uid + the final pdfId list so
// the verify step can unlock every PDF even if the browser drops.
async function handlePOST(req: NextRequest) {
  const creds = getRazorpayCreds();
  if (!creds) {
    return NextResponse.json({ error: 'Payments are not set up yet. Please try again later.' }, { status: 503 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const { idToken, pdfIds } = body || {};
  if (!idToken || typeof idToken !== 'string' || !Array.isArray(pdfIds) || pdfIds.length === 0) {
    return NextResponse.json({ error: 'idToken and at least one PDF are required.' }, { status: 400 });
  }

  let uid: string;
  try {
    uid = (await getAdminAuth().verifyIdToken(idToken)).uid;
  } catch {
    return NextResponse.json({ error: 'Please log in again.' }, { status: 401 });
  }

  const config = await getBundleConfig();
  if (!config.enabled) {
    return NextResponse.json({ error: 'The bundle builder is currently turned off.' }, { status: 400 });
  }

  const db = getAdminDb();

  // Which of these does the student already own? (single-field query, no index)
  const owned = await db.collection('purchases').where('uid', '==', uid).get();
  const ownedIds = new Set(owned.docs.map((d) => (d.data() as any).pdfId));

  // Load each requested PDF; keep only published, paid, not-already-owned ones.
  const wanted = Array.from(new Set(pdfIds.filter((x: unknown) => typeof x === 'string'))) as string[];
  const items: { id: string; title: string; price: number }[] = [];
  for (const id of wanted) {
    if (ownedIds.has(id)) continue;
    const snap = await db.collection('pdfs').doc(id).get();
    if (!snap.exists) continue;
    const p = snap.data() as any;
    const price = Number(p.price) || 0;
    if (p.published === false || p.isFree === true || price <= 0) continue;
    items.push({ id, title: p.title || 'PDF', price });
  }

  if (items.length === 0) {
    return NextResponse.json({ error: 'None of the selected PDFs are available to buy (you may already own them).' }, { status: 400 });
  }

  const pricing = computeBundlePricing(items.map((i) => i.price), config.tiers);
  const amount = Math.round(pricing.total * 100); // paise
  const pdfIdsCsv = items.map((i) => i.id).join(',');

  const basic = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
  let order: any = {};
  try {
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: `bundle_${uid.slice(0, 8)}_${Date.now()}`.slice(0, 40),
        notes: { uid, bundle: '1', pdfIds: pdfIdsCsv, count: String(items.length), discountPct: String(pricing.discountPct) },
      }),
    });
    order = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !order.id) {
      return NextResponse.json({ error: order?.error?.description || 'Could not start the payment.' }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ error: 'Could not reach the payment service.' }, { status: 502 });
  }

  return NextResponse.json({
    orderId: order.id,
    amount,
    currency: 'INR',
    keyId: creds.keyId,
    count: items.length,
    subtotal: pricing.subtotal,
    discountPct: pricing.discountPct,
    discountAmount: pricing.discountAmount,
    total: pricing.total,
    pdfIds: items.map((i) => i.id),
    titles: items.map((i) => i.title),
    skipped: wanted.length - items.length,
  });
}
