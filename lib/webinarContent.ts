// Webinar landing-page content model.
//
// One reusable landing page serves every webinar — only this content changes.
// Optional blocks hide when their field is empty. For v1 (design lock) the GATE
// 2028 webinar is the only entry; later this comes from an editable content
// sheet in the admin.

export interface WalkAwayItem { title: string; line: string }
export interface AgendaItem { name: string; line: string; minutes: string }
export interface ResultItem { name: string; exam: string; result: string; photo?: string }
export interface ReviewItem { name: string; stars: number; quote: string; attended: string }
export interface FaqItem { q: string; a: string }

export interface WebinarContent {
  slug: string;
  // Hero
  tagLine: string;
  headline1: string;       // white part
  headline2: string;       // gold part
  promise: string;
  audience: string;
  // Session
  dateTimeISO: string;     // full ISO with +05:30 offset
  dateLabel: string;       // "Sat, 13 Dec"
  timeLabel: string;       // "7:00 PM IST"
  reportByLabel: string;   // "6:50 PM IST"
  platform: string;        // "GAME Live App / YouTube Live"
  joinUrl?: string;        // optional live join link — makes the admit-card button clickable
  // Who it's for — bullets, OR an exam-style question card (decision sessions)
  whoForHeading: string;
  whoForBullets?: string[];
  whoForQuestion?: { kicker: string; heading: string; question: string; options: string[]; correctIndex: number; answerLine: string };
  // Optional video
  video?: { note: string; poster?: string; url?: string };
  // What you walk away with (4)
  walkAway: WalkAwayItem[];
  // Optional compare tabs (decision sessions)
  compareTabs?: string[];
  // Agenda "question paper" (3)
  agenda: AgendaItem[];
  // Host + optional offer
  host: { name: string; title: string; bio: string; photo?: string };
  offer?: string;
  offerNote?: string;      // small editable line on the offer ticket stub
  // Optional proof (empty = hidden)
  results?: ResultItem[];
  reviews?: ReviewItem[];
  // Optional "Next on the schedule" cards — hidden until at least one is added
  upcoming?: { tag: string; title: string; audience: string }[];
  // FAQ — 4 fixed + 1 custom
  faqCustom?: FaqItem;
  // Sign-up chips
  yearChips: string[];
  branchChips: string[];
  q3Question: string;
  q3Chips: string[];
  profileLine: string;
  // Admit-card "for" line
  admitFor: string;
}

// Shared across every webinar.
export const CREDIBILITY = [
  { big: '14+', small: 'Years of mentoring' },
  { big: 'ME + CE', small: 'Mechanical and Civil' },
  { big: 'Tech + Non-Tech', small: 'Exams coverage' },
];

export const FREE_RESOURCES = [
  { label: 'Watch free videos — Tech', sub: 'GATE / ESE YouTube channel', href: 'https://www.youtube.com/@gblions', cta: 'YouTube' },
  { label: 'Watch free videos — AE / JE', sub: 'SSC / RRB JE YouTube channel', href: 'https://www.youtube.com/@gblionsaeje', cta: 'YouTube' },
  { label: 'Free study material', sub: 'Notes, PDFs and videos', href: 'https://student.gameacademy.in/free', cta: 'Free Library' },
  { label: 'Get the GAME Live App', sub: 'Courses and test series', href: 'https://play.google.com/store/apps/details?id=co.penny.wpsvp', cta: 'Live App' },
];

export const FIXED_FAQS: FaqItem[] = [
  { q: 'Is it really free?', a: 'Yes. Save your seat and join on the day — no payment, ever. Your admit card and joining link come on WhatsApp.' },
  { q: 'Where do I join?', a: 'On the GAME Live App or YouTube Live. We send the exact link on WhatsApp before the session starts.' },
  { q: 'What if I miss it?', a: 'A replay goes out on WhatsApp after the session, so you will not lose anything if you register.' },
  { q: 'Do I need to prepare anything?', a: 'Just keep a pen and notebook ready, and join 10 minutes early. Bring your questions for the live Q&A.' },
];

// Other live webinars shown under "Next on the schedule".
// Upcoming webinars. Empty by default so the "Next on the schedule" section
// stays hidden until a real webinar is scheduled.
export const UPCOMING: { tag: string; title: string; audience: string }[] = [];

// ----- GATE 2028 Early Start Plan (the v1 webinar) -----
const GATE_2028: WebinarContent = {
  slug: 'gate-2028-early-start',
  tagLine: 'Free live session · Early start',
  headline1: 'Start GATE 2028 early.',
  headline2: 'Start it the right way.',
  promise: 'Gaurav Babu Sir shows 2nd and 3rd year Mechanical and Civil students what to study now, what can wait, and which early-start mistakes to avoid.',
  audience: '2nd and 3rd year · Mechanical and Civil',
  dateTimeISO: '2026-12-13T19:00:00+05:30',
  dateLabel: 'Sat, 13 Dec',
  timeLabel: '7:00 PM IST',
  reportByLabel: '6:50 PM IST',
  platform: 'GAME Live App / YouTube Live',
  whoForHeading: 'This session is for you if…',
  whoForBullets: [
    'You are in 2nd or 3rd year and want a head start on GATE.',
    'You do not know where to begin, or what to begin with.',
    'You started, but your preparation feels scattered.',
    'You want to balance college studies and GATE together.',
  ],
  video: { note: 'A 60-second clip of Sir on why the first 60 seconds of early prep matter.' },
  walkAway: [
    { title: 'What to start with now', line: 'The first subjects and habits that pay off later.' },
    { title: 'A semester-wise outline', line: 'A simple map from today to GATE 2028.' },
    { title: 'College and GATE together', line: 'How to split time without hurting either.' },
    { title: 'Mistakes to avoid early', line: 'The common ones in the first six months.' },
  ],
  agenda: [
    { name: 'Why starting early works', line: 'The maths behind a calm, early start.', minutes: '15 min' },
    { name: 'Your roadmap to GATE 2028', line: 'Semester-wise, subject by subject.', minutes: '30 min' },
    { name: 'Ask Sir live', line: 'Your questions, answered on the call.', minutes: '15 min' },
  ],
  host: {
    name: 'Gaurav Babu Sir',
    title: 'Founder and mentor · GAME Academy',
    bio: '14+ years of mentoring engineering students for GATE, ESE and all JE exams. Teaches Mechanical and Civil, and the non-tech portion for every technical exam.',
    photo: '/gaurav-sir.webp',
  },
  offer: 'Attend live and get Sir’s GATE 2028 early-start checklist, free.',
  // results / reviews intentionally omitted for v1 — they only show with real,
  // verified proof. (Shown as clearly-marked placeholders in the design review.)
  faqCustom: { q: 'Is this only for GATE?', a: 'It is built around GATE 2028, but the early-start method helps any engineering aspirant plan the next two years.' },
  yearChips: ['2nd year', '3rd year', 'Final year', 'Passed out', 'Diploma'],
  branchChips: ['Mechanical', 'Civil', 'Other branch'],
  q3Question: 'What are you aiming for?',
  q3Chips: ['GATE', 'ESE', 'PSU', 'Not sure yet'],
  profileLine: 'Sir covers how to start early for your branch and year in the live Q&A.',
  admitFor: '2nd and 3rd year students',
};

const WEBINARS: Record<string, WebinarContent> = {
  [GATE_2028.slug]: GATE_2028,
};

export function getWebinar(slug: string): WebinarContent | null {
  return WEBINARS[slug] ?? null;
}

export function getAllWebinarSlugs(): string[] {
  return Object.keys(WEBINARS);
}
