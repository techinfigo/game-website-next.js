import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin';
import { getCorsHeaders } from '@/lib/cors';
import { getRazorpayCreds } from '@/lib/razorpay';
import { sendPdfReceiptToStudent, sendPdfSaleToTeam } from '@/lib/mailer';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: getCorsHeaders(req.headers.get('origin')) });
}

export async function POST(req: NextRequest) {
  const res = await handlePOST(req);
  const headers = getCorsHeaders(req.headers.get('origin'));
  Object.entries(headers).forEach(([k, v]) => res.headers.set(k, v));
  return res;
}

// Verifies a bundle payment and records ONE purchase per PDF (so each unlocks
// through the existing per-PDF access check). The PDF list comes from the
// Razorpay order notes, so the client can't unlock PDFs it didn't pay for.
async function handlePOST(req: NextRequest) {
  const creds = getRazorpayCreds();
  if (!creds) return NextResponse.json({ error: 'Payments are not set up yet.' }, { status: 503 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const { idToken, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
  if (!idToken || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Missing payment details.' }, { status: 400 });
  }

  let uid: string;
  try {
    uid = (await getAdminAuth().verifyIdToken(idToken)).uid;
  } catch {
    return NextResponse.json({ error: 'Please log in again.' }, { status: 401 });
  }

  const expected = crypto
    .createHmac('sha256', creds.keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (expected !== razorpay_signature) {
    return NextResponse.json({ error: 'Payment could not be verified.' }, { status: 400 });
  }

  const db = getAdminDb();

  // Idempotency: this payment already recorded? treat as success.
  const existing = await db.collection('purchases').where('paymentId', '==', razorpay_payment_id).limit(1).get();
  if (!existing.empty) {
    return NextResponse.json({ success: true, alreadyRecorded: true });
  }

  // The authoritative PDF list + amount come from the order on Razorpay's side.
  let pdfIds: string[] = [];
  let amountPaid = 0;
  let orderUid = '';
  try {
    const basic = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
    const orderRes = await fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
      headers: { Authorization: `Basic ${basic}` },
    });
    const order = await orderRes.json().catch(() => ({} as any));
    if (orderRes.ok) {
      pdfIds = String(order?.notes?.pdfIds || '').split(',').map((s) => s.trim()).filter(Boolean);
      amountPaid = Number(order?.amount || 0) / 100;
      orderUid = String(order?.notes?.uid || '');
    }
  } catch {
    /* handled below */
  }

  if (orderUid && orderUid !== uid) {
    return NextResponse.json({ error: 'This payment belongs to another account.' }, { status: 400 });
  }
  if (pdfIds.length === 0) {
    return NextResponse.json({ error: 'Could not read the purchased items. Please contact support.' }, { status: 502 });
  }

  const perPdf = Math.round((amountPaid / pdfIds.length) * 100) / 100;
  const now = new Date().toISOString();

  // One purchase doc per PDF, all sharing the bundle's payment id.
  const batch = db.batch();
  for (const pdfId of pdfIds) {
    let title = 'PDF';
    try {
      const s = await db.collection('pdfs').doc(pdfId).get();
      if (s.exists) title = (s.data() as any).title || 'PDF';
    } catch { /* keep default */ }
    const ref = db.collection('purchases').doc();
    batch.set(ref, {
      uid,
      pdfId,
      pdfTitle: title,
      amount: perPdf,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      bundle: true,
      status: 'Success',
      date: now,
      createdAt: now,
    });
  }
  await batch.commit();

  // Student receipt + team "new sale" alert for the whole bundle (best-effort).
  try {
    const [userRec, settingsSnap] = await Promise.all([
      getAdminAuth().getUser(uid).catch(() => null),
      db.collection('settings').doc('site').get().catch(() => null),
    ]);
    const studentEmail = userRec?.email || '';
    const notifyEmail = (settingsSnap?.exists ? (settingsSnap.data() as any)?.notifyEmail : '') || '';
    const info = {
      pdfTitle: `Bundle of ${pdfIds.length} PDFs`,
      amount: amountPaid,
      paymentId: razorpay_payment_id,
      studentName: userRec?.displayName || '',
      studentEmail,
      studentPhone: userRec?.phoneNumber || '',
    };
    await Promise.all([
      studentEmail ? sendPdfReceiptToStudent(info) : Promise.resolve(false),
      notifyEmail ? sendPdfSaleToTeam(notifyEmail, info) : Promise.resolve(false),
    ]);
  } catch (e) {
    console.error('Bundle purchase emails failed:', e);
  }

  return NextResponse.json({ success: true, unlocked: pdfIds.length });
}
