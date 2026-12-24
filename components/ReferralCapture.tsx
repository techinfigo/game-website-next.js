'use client';

// Invisible helper mounted site-wide. It:
//  1) remembers a ?ref=CODE from a referral link, and
//  2) once the visitor is signed in, reports it once so both sides get rewarded.
import { useEffect, useRef } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { loadFirebase } from '@/lib/loadFirebase';

const REF_KEY = 'game_ref';
const DONE_KEY = 'game_ref_done';

const ReferralCapture: React.FC = () => {
  const { isLoggedIn } = useAuth();
  const ran = useRef(false);

  // Capture ?ref= as early as possible.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = (params.get('ref') || '').trim().toUpperCase();
      if (ref) localStorage.setItem(REF_KEY, ref);
    } catch (_) {}
  }, []);

  // Attribute once the student is signed in.
  useEffect(() => {
    if (!isLoggedIn || ran.current) return;
    let ref = '';
    try {
      if (localStorage.getItem(DONE_KEY)) { ran.current = true; return; }
      ref = (localStorage.getItem(REF_KEY) || '').trim();
    } catch (_) {}
    if (!ref) return;
    ran.current = true;

    (async () => {
      try {
        const { auth } = await loadFirebase();
        const current = auth.currentUser;
        if (!current) { ran.current = false; return; }
        const idToken = await current.getIdToken();
        await fetch('/api/referral/attribute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken, refCode: ref }),
        });
      } catch (_) {
        // best-effort; server is idempotent so a later retry is safe
      } finally {
        try {
          localStorage.setItem(DONE_KEY, '1');
          localStorage.removeItem(REF_KEY);
        } catch (_) {}
      }
    })();
  }, [isLoggedIn]);

  return null;
};

export default ReferralCapture;
