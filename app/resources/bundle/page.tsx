import React from 'react';
import BundleBuilderPage from '@/components/BundleBuilderPage';
import { getBundleConfig } from '@/lib/bundleServerContent';

// Re-read the admin tier config at most once a minute.
export const revalidate = 60;

export default async function BundlePage() {
  const config = await getBundleConfig();
  return <BundleBuilderPage config={config} />;
}
