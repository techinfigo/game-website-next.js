import React from 'react';
import KnowledgePitaraPage from '@/components/KnowledgePitaraPage';
import { getBundleConfig } from '@/lib/bundleServerContent';

// Re-read the admin tier config at most once a minute.
export const revalidate = 60;

export default async function Resources() {
  const config = await getBundleConfig();
  return <KnowledgePitaraPage bundleConfig={config} />;
}
