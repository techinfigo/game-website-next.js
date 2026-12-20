import React from 'react';
import TestSeriesPage from '@/components/TestSeriesPage';
import { getTestSeriesContent } from '@/lib/testSeriesServerContent';

// Re-read the admin-edited content at most once a minute, so changes made in
// the admin panel show up on the live page within ~60s.
export const revalidate = 60;

export default async function TestSeries() {
  const content = await getTestSeriesContent();
  return <TestSeriesPage content={content} />;
}
