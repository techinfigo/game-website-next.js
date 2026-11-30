// CORS for the endpoints the student portal calls cross-origin (auth handoff,
// OTP, payments). The portal can be served from its custom domain or its Vercel
// URL, so we reflect the request's Origin when it is one we trust, instead of
// hardcoding a single value. PORTAL_ORIGIN can add one more allowed origin.
const ALLOWED_ORIGINS = new Set([
  'https://student.gameacademy.in',
  'https://game-student-portal.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
]);

// Vercel preview deployments of the student portal, scoped to our own Vercel
// account (the "-techinfigos-projects" suffix is account-specific and can't be
// spoofed by a third party). Lets the team log in and review a preview before it
// goes live, instead of only on production.
const PORTAL_PREVIEW_RE = /^https:\/\/game-student-portal-[a-z0-9-]+-techinfigos-projects\.vercel\.app$/;

export function getCorsHeaders(origin?: string | null) {
  const envOrigin = process.env.PORTAL_ORIGIN;
  let allow = 'https://student.gameacademy.in';
  if (origin && (ALLOWED_ORIGINS.has(origin) || origin === envOrigin || PORTAL_PREVIEW_RE.test(origin))) {
    allow = origin;
  } else if (envOrigin) {
    allow = envOrigin;
  }
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}
