// Content model + built-in defaults for the Test Series landing page
// (/test-series). The admin "Test Series Page" screen stores an override
// document in Firestore; the server loader merges it OVER these defaults, so
// a missing/empty document never breaks the page.
//
// Icons are stored as string names and mapped to lucide-react components in
// TestSeriesPage via ICON_MAP, so the admin can pick an icon from a fixed list.

export type IconName =
  | 'Timer' | 'Search' | 'Brain' | 'MonitorPlay' | 'FileText'
  | 'BarChart3' | 'Flag' | 'Target' | 'Smartphone' | 'ShieldCheck'
  | 'Lock' | 'PlayCircle';

export interface TsLevel { tag: string; title: string; desc: string; boss?: boolean }
export interface TsIconCard { icon: IconName; title: string; desc: string }
export interface TsStep { n: string; title: string; desc: string }
export interface TsStat { v: string; l: string }
export interface TsFaq { q: string; a: string }

export interface TestSeriesContent {
  // Links
  portalUrl: string;
  vijetaGate: string;
  vijetaSscje: string;

  // Hero
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroEnrolledText: string;      // text before the "Sign in on the portal" link
  previewTitle: string;
  previewSteps: string[];        // 3 short steps in the preview card
  previewNote: string;

  // Exam chips
  chipsLabel: string;
  chips: string[];
  chipsNote: string;

  // Why a test series
  whyTitle: string;
  whySubtitle: string;
  levels: TsLevel[];
  benefits: TsIconCard[];

  // Three clicks
  stepsTitle: string;
  stepsSubtitle: string;
  steps: TsStep[];
  bannerText: string;
  bannerCta: string;

  // Portal walkthrough / tour
  portalTitle: string;
  portalSubtitle: string;
  walkthroughLabel: string;
  walkthroughTitle: string;
  walkthroughNote: string;
  tour: string[];
  tourStepNote: string;          // shown when a tour row is expanded

  // Inside the portal
  insideTitle: string;
  insideSubtitle: string;
  inside: TsIconCard[];

  // Founder block
  founderImage: string;
  founderKicker: string;
  founderTitlePre: string;
  founderTitleHighlight: string;
  founderQuote: string;
  founderStats: TsStat[];

  // FAQ
  faqTitle: string;
  faqs: TsFaq[];

  // Final CTA
  ctaTitle: string;
  ctaSubtitle: string;
  disclaimer: string;
}

export const DEFAULT_TEST_SERIES: TestSeriesContent = {
  portalUrl: 'https://courses.gameacademy.in',
  vijetaGate: 'https://wpsvp.courses.store/courses/700848',
  vijetaSscje: 'https://wpsvp.courses.store/courses/706159?filterId=1&sortId=7',

  heroBadge: 'Test Series · Real Exam Simulation',
  heroTitleLine1: 'Every Mock Is a Match.',
  heroTitleHighlight: 'Play It Like Exam Day.',
  heroSubtitle:
    'Mechanical and Civil test series for GATE, ESE, SSC JE, RRB JE and State AE/JE. Pick your exam and series inside the GAME Test Portal, once, and start practising.',
  heroEnrolledText: 'Already enrolled?',
  previewTitle: 'Your practice starts here',
  previewSteps: ['Choose your exam', 'Choose your branch and series', 'Attempt your first test'],
  previewNote: 'A quick look at the portal — open it to see your exams and series.',

  chipsLabel: 'Test series for',
  chips: ['GATE', 'ESE', 'SSC JE', 'RRB JE', 'State AE / JE', 'Mechanical', 'Civil'],
  chipsNote: 'Branches and packages are confirmed on the portal. These labels are information only, not selectors.',

  whyTitle: 'Why a test series, really?',
  whySubtitle: 'Studying tells you what you know. A test series shows what you can do in 3 hours, under pressure.',
  levels: [
    { tag: 'Level 1', title: 'Topic tests', desc: 'Learn a topic, then check it immediately. Cheap place to make mistakes.', boss: false },
    { tag: 'Level 2', title: 'Subject tests', desc: 'Join topics together. See which subject is quietly costing you marks.', boss: false },
    { tag: 'Level 3', title: 'Full-length mocks', desc: 'Real paper, real clock. Practise speed, choices and nerves together.', boss: false },
    { tag: 'Boss level', title: 'PYQ papers', desc: 'Past exam papers show what the real examiner likes to ask.', boss: true },
  ],
  benefits: [
    { icon: 'Timer', title: 'You learn the clock', desc: 'Most lost marks are lost to time, not knowledge. Mocks teach you when to skip and when to push.' },
    { icon: 'Search', title: 'You find the gaps early', desc: 'A wrong answer in a test costs nothing. The same one on exam day costs a rank.' },
    { icon: 'Brain', title: 'You build exam temperament', desc: 'By your 20th paper, a 3-hour exam feels like a normal day, not a shock.' },
  ],

  stepsTitle: 'Your path, in three clicks',
  stepsSubtitle: 'No catalogue to browse here. The choosing happens once, inside the portal.',
  steps: [
    { n: '1', title: 'Open the portal', desc: 'One button on this page takes you straight in.' },
    { n: '2', title: 'Choose your exam and series', desc: 'Select exam, branch and series there. Check what’s included before you decide.' },
    { n: '3', title: 'Attempt, review, repeat', desc: 'Take the test, read the solutions, fix the weak topic, take the next one.' },
  ],
  bannerText: 'Bought a course? Your test series may already be unlocked. Sign in with your registered mobile number.',
  bannerCta: 'Explore Test Series',

  portalTitle: 'See the portal before you open it',
  portalSubtitle: 'A short tour so you know what you’re walking into.',
  walkthroughLabel: 'Portal walkthrough',
  walkthroughTitle: 'A short tour of the portal',
  walkthroughNote: 'Walkthrough video coming soon',
  tour: [
    'Find your exam and branch',
    'See what a series includes',
    'Attempt a test and read the solutions',
    'Check your performance report',
  ],
  tourStepNote: 'You’ll do this step inside the portal — open it to try it yourself.',

  insideTitle: 'Inside the portal',
  insideSubtitle: 'What students find when they open it.',
  inside: [
    { icon: 'MonitorPlay', title: 'Exam-style test screen', desc: 'Practise on an interface that feels like the real online exam.' },
    { icon: 'FileText', title: 'Detailed solutions', desc: 'Understand each question, not only the answer key.' },
    { icon: 'BarChart3', title: 'Performance analysis', desc: 'See which subjects and topics are holding your score down.' },
    { icon: 'Flag', title: 'Rank among peers', desc: 'Know where you stand against other aspirants.' },
    { icon: 'Target', title: 'Mechanical and Civil focus', desc: 'Series planned by branch and exam, not one-size-fits-all.' },
    { icon: 'Smartphone', title: 'Practise on your phone', desc: 'Open the portal on mobile or laptop.' },
  ],

  founderImage: '/gaurav-sir.webp',
  founderKicker: 'The mind behind the tests',
  founderTitlePre: 'Tests designed by',
  founderTitleHighlight: 'Gaurav Babu Sir',
  founderQuote: 'Every mock is built the way the real exam tests you — so you practise the exam, not just the syllabus.',
  founderStats: [
    { v: '14+', l: 'Years Teaching' },
    { v: '5000+', l: 'Selections' },
    { v: '50+', l: 'Top Ranks' },
  ],

  faqTitle: 'Before you click',
  faqs: [
    { q: 'Why don’t I see the test series list on this page?', a: 'The list lives in the Test Portal, so you choose your exam, branch and series once, in one place, instead of choosing here and again there.' },
    { q: 'I bought a course. Do I need to buy the test series again?', a: 'In many courses the test series is already bundled. Sign in on the portal with your registered mobile number to check what is unlocked for you.' },
    { q: 'Where do I see price, validity and what’s included?', a: 'All of that is shown on the portal when you open a series, so the details are always current.' },
    { q: 'Can I try a test before buying?', a: 'Open the portal to see which free or sample tests are available for your exam.' },
    { q: 'Can I use the portal on my phone?', a: 'Yes. The portal works on both mobile and laptop.' },
    { q: 'Who do I contact if I can’t log in?', a: 'Use the support option on the portal, or reach GAME Academy support, and we’ll help you get in.' },
  ],

  ctaTitle: 'Ready to play the real thing?',
  ctaSubtitle: 'Choose your exam inside the portal and take your first test today.',
  disclaimer: 'GAME Academy test series are practice tools. Results depend on each student’s effort. Official exam notices govern syllabus, pattern and dates.',
};

// The list of icons the admin can choose for benefit / inside cards.
export const TS_ICON_NAMES: IconName[] = [
  'Timer', 'Search', 'Brain', 'MonitorPlay', 'FileText',
  'BarChart3', 'Flag', 'Target', 'Smartphone', 'ShieldCheck', 'Lock', 'PlayCircle',
];
