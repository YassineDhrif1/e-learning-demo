'use client';

import { Suspense } from 'react';
import NavigationLoader from './NavigationLoader';

// NavigationLoader uses useSearchParams() which must be wrapped in Suspense
export default function NavigationLoaderWrapper() {
  return (
    <Suspense fallback={null}>
      <NavigationLoader />
    </Suspense>
  );
}
