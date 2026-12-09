import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import WebinarLanding from '@/components/webinar/WebinarLanding';
import { getAllWebinarSlugs } from '@/lib/webinarContent';
import { getWebinarContent } from '@/lib/webinarServerContent';

// Content lives in Firestore (edited from the admin "Webinars" screen) and is
// merged over the built-in default. Re-check every 5 minutes, and allow slugs
// the admin created that have no built-in default to render on demand.
export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return getAllWebinarSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getWebinarContent(slug);
  if (!c) return { title: 'Webinar · GAME Academy' };
  const title = `${c.headline1} ${c.headline2}`.trim();
  return {
    title: `${title} · Free Live Session · GAME Academy`,
    description: c.promise,
    robots: { index: false, follow: false }, // ad landing page — not for organic search
    openGraph: { title, description: c.promise },
  };
}

export default async function WebinarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getWebinarContent(slug);
  if (!content) notFound();
  return <WebinarLanding content={content} />;
}
