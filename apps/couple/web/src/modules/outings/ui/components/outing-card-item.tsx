'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import type { OutingNearbyCard } from '../../view-models/outings-map.view-model';
import { areaWords } from './area-words';
import { DistanceBadge } from './distance-badge';
import { LabelDot } from './label-dot';
import { LabelTile } from './label-tile';

const META_SEPARATOR = ' · ';

type Props = {
    readonly card: OutingCard;
    // R16: « à 1,2 km » with « Autour de moi », null otherwise.
    readonly nearby: Pick<OutingNearbyCard, 'distance' | 'isNearest'> | null;
};

// R3, R4, R10: a date of the list, its label tile or photo, its name and price, where and which cuisine, its label and,
// on a shared date, who added it. The whole card opens its page.
export function OutingCardItem({ card, nearby }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const meta = [areaWords(t, card.areaText), card.cuisine]
        .filter((part): part is string => part !== null)
        .join(META_SEPARATOR);
    const addedBy = card.isShared
        ? t(card.isOwner ? 'card.addedByMe' : 'card.addedByPartner')
        : null;
    return (
        <li>
            <Link
                href={card.href}
                className="flex gap-3 rounded-2xl border border-border bg-card p-2.5 focus-visible:outline-2 focus-visible:outline-ring"
            >
                <LabelTile
                    label={card.label}
                    photoSrc={card.photoSrc}
                    photoAlt=""
                    sizes="60px"
                    className="size-15 rounded-[14px]"
                    iconClassName="size-5.5"
                />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[15px] font-semibold">
                            {card.name}
                        </span>
                        {card.price === null ? null : (
                            <span className="flex-none text-[13px] font-semibold text-muted-foreground">
                                {card.price}
                            </span>
                        )}
                    </span>
                    {meta === '' ? null : (
                        <span className="truncate text-[13px] text-muted-foreground">
                            {meta}
                        </span>
                    )}
                    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <LabelDot label={card.label} />
                        <span className="truncate">
                            {[card.label?.name ?? null, addedBy]
                                .filter((part): part is string => part !== null)
                                .join(META_SEPARATOR)}
                        </span>
                    </span>
                </span>
                {nearby === null ? null : (
                    <DistanceBadge
                        distance={nearby.distance}
                        isNearest={nearby.isNearest}
                    />
                )}
            </Link>
        </li>
    );
}
