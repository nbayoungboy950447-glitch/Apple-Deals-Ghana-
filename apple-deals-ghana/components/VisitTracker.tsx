'use client';

import React, { Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';

function VisitTrackerInner() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/mystore')) return;

    // Add any visit logging or analytics call here using `pathname`
  }, [pathname]);

  return null;
}

export function VisitTracker() {
  return (
    <Suspense fallback={null}>
      <VisitTrackerInner />
    </Suspense>
  );
}
