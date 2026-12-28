import { redirect } from 'next/navigation';

// Bundle selection now lives directly on the Resources page, so send any old
// /resources/bundle links there.
export default function BundlePage() {
  redirect('/resources');
}
