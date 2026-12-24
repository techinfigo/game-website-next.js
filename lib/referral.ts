// Referral helpers (server-side only — uses the Admin SDK).
//
// Model:
//  - Every student gets a unique referral code stored on users/<uid>.referralCode.
//  - When a NEW student registers via someone's code, we record it on their
//    profile (referredBy / referredByUid), create a `referrals` document, and
//    generate a ₹500 coupon for BOTH the referrer and the new student.
//  - The admin "Referrals" screen lists these and lets staff mark a reward as
//    given (for manual Classplus rewards).

import { getAdminDb } from './firebase-admin';

const REWARD_RUPEES = 500;

// Deterministic, readable code from a uid (so the same student always gets the
// same code). e.g. GAME7F3K9
export function codeForUid(uid: string): string {
  const tail = (uid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-5).toUpperCase();
  return `GAME${tail || Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function randomCouponCode(): string {
  const s = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `REF${s}`;
}

// Ensure the user has a referralCode saved; return it.
export async function ensureReferralCode(uid: string): Promise<string> {
  const db = getAdminDb();
  const ref = db.collection('users').doc(uid);
  const snap = await ref.get();
  const existing = snap.exists ? (snap.data() as any)?.referralCode : '';
  if (existing) return existing as string;
  const code = codeForUid(uid);
  await ref.set({ referralCode: code }, { merge: true });
  return code;
}

// Create a one-time ₹500 flat coupon in the `coupons` collection and return its
// code. Validated by lib/coupons.ts applyCoupon on checkout.
async function createRewardCoupon(forUid: string, note: string): Promise<string> {
  const db = getAdminDb();
  const code = randomCouponCode();
  await db.collection('coupons').add({
    code,
    type: 'flat',
    value: REWARD_RUPEES,
    active: true,
    maxUses: 1,
    usedCount: 0,
    source: 'referral',
    forUid,
    note,
    createdAt: new Date().toISOString(),
  });
  return code;
}

export interface AttributeResult {
  success: boolean;
  reason?: string;
  yourCoupon?: string; // the new student's ₹500 coupon
}

// Record that `uid` (a newly registered student) was referred via `refCode`,
// and reward both sides. Idempotent: a second call is a no-op.
export async function attributeReferral(
  uid: string,
  refCodeRaw: string,
  info: { name?: string; phone?: string; email?: string }
): Promise<AttributeResult> {
  const db = getAdminDb();
  const refCode = (refCodeRaw || '').trim().toUpperCase();
  if (!refCode) return { success: false, reason: 'No referral code.' };

  const userRef = db.collection('users').doc(uid);
  const userSnap = await userRef.get();
  const userData = userSnap.exists ? (userSnap.data() as any) : {};

  // Already attributed? no-op.
  if (userData.referredBy) return { success: false, reason: 'Already referred.' };

  // The referred student's own code must not equal the one they're entering.
  const ownCode = userData.referralCode || codeForUid(uid);
  if (refCode === ownCode) return { success: false, reason: 'You cannot use your own code.' };

  // Find the referrer by their code.
  const refQ = await db.collection('users').where('referralCode', '==', refCode).limit(1).get();
  if (refQ.empty) return { success: false, reason: 'Invalid referral code.' };
  const referrerDoc = refQ.docs[0];
  const referrerUid = referrerDoc.id;
  if (referrerUid === uid) return { success: false, reason: 'You cannot refer yourself.' };

  // Guard against a duplicate referrals record for this student.
  const dup = await db.collection('referrals').where('referredUid', '==', uid).limit(1).get();
  if (!dup.empty) {
    await userRef.set({ referredBy: refCode, referredByUid: referrerUid }, { merge: true });
    return { success: false, reason: 'Already recorded.' };
  }

  // Reward both sides.
  const [friendCoupon, referrerCoupon] = await Promise.all([
    createRewardCoupon(uid, `Referral reward (joined via ${refCode})`),
    createRewardCoupon(referrerUid, `Referral reward (${info.name || info.phone || 'a friend'} joined)`),
  ]);

  await Promise.all([
    userRef.set({ referredBy: refCode, referredByUid: referrerUid, rewardCoupon: friendCoupon }, { merge: true }),
    referrerDoc.ref.set({ referralRewardCoupon: referrerCoupon }, { merge: true }),
    db.collection('referrals').add({
      referrerUid,
      referrerCode: refCode,
      referrerName: (referrerDoc.data() as any)?.name || '',
      referrerPhone: (referrerDoc.data() as any)?.phone || '',
      referredUid: uid,
      referredName: info.name || '',
      referredPhone: info.phone || '',
      referredEmail: info.email || '',
      status: 'registered',
      rewardGiven: false,          // staff flips this for manual Classplus rewards
      friendCoupon,
      referrerCoupon,
      createdAt: new Date().toISOString(),
    }),
  ]);

  return { success: true, yourCoupon: friendCoupon };
}
