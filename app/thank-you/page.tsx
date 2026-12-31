import React, { Suspense } from 'react';
import ThankYouPage from '@/components/ThankYouPage';

export const dynamic = 'force-dynamic';

export default function ThankYou() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3efe4]" />}>
      <ThankYouPage />
    </Suspense>
  );
}
