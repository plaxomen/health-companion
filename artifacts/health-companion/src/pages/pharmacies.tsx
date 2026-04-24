import React, { Suspense } from 'react';

const MapComponent = React.lazy(() => import('@/components/map/PharmacyMap'));

export default function Pharmacies() {
  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col">
      <h1 className="text-3xl font-bold tracking-tight">Pharmacies</h1>
      <div className="flex-1 rounded-lg overflow-hidden border">
        <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-muted">Loading map...</div>}>
          <MapComponent />
        </Suspense>
      </div>
    </div>
  );
}
