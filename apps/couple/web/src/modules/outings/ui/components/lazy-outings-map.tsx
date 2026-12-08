'use client';

import { Skeleton } from '@cocooning/design-system';
import dynamic from 'next/dynamic';

// Decision 0071, the one exception to core.md rule 23: MapLibre needs the browser (WebGL, window) and weighs some
// hundreds of kB, so the map and its library load in the browser only, once the map is shown, never with the list.
export const LazyOutingsMap = dynamic(
    () => import('./outings-map').then(({ OutingsMap }) => OutingsMap),
    {
        ssr: false,
        loading: () => <Skeleton className="absolute inset-0 rounded-none" />,
    },
);
