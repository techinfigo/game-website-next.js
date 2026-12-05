import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import WebinarLanding from '@/components/webinar/WebinarLanding';
import { getWebinar, getAllWebinarSlugs } from '@/lib/webinarContent';

export function generateStaticParams() {
  return getAllWebinarSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getWebinar(slug);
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
  const content = getWebinar(slug);
  if (!content) notFound();
  return <WebinarLanding content={content} />;
}
