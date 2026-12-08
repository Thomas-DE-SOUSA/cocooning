'use client';

import { cn } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingDistanceText } from '../../view-models/outings-map.view-model';

type Props = {
    readonly distance: OutingDistanceText;
    readonly isNearest: boolean;
};

// R16: « à 450 m », the nearest date filled in the accent, the others tinted.
export function DistanceBadge({ distance, isNearest }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    return (
        <span
            className={cn(
                'inline-flex h-7 flex-none items-center self-center rounded-full px-2.5 text-[13px] font-bold whitespace-nowrap',
                isNearest
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-primary/12 text-primary',
            )}
        >
            {t(`aroundMe.distance.${distance.unit}`, { value: distance.value })}
        </span>
    );
}
