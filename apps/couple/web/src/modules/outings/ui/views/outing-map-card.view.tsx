'use client';

import { buttonVariants, cn } from '@cocooning/design-system';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import type { OutingDistanceText } from '../../view-models/outings-map.view-model';
import { areaWords } from '../components/area-words';
import { LabelTile } from '../components/label-tile';

type Props = {
    readonly card: OutingCard;
    // R16: null until the phone gave my position.
    readonly distance: OutingDistanceText | null;
};

const META_SEPARATOR = ' · ';

// R15: the date of the pin touched, at the bottom of the map, above the OpenStreetMap credit; « Y aller » opens its page.
export function OutingMapCardView({ card, distance }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const meta = [
        card.label?.name ?? null,
        areaWords(t, card.areaText),
        card.price,
    ]
        .filter((part): part is string => part !== null)
        .join(META_SEPARATOR);
    return (
        <section
            aria-label={card.name}
            className="absolute inset-x-3 bottom-8 z-10 flex items-center gap-3 rounded-[18px] border border-border bg-card p-3 shadow-xl"
        >
            <LabelTile
                label={card.label}
                photoSrc={card.photoSrc}
                photoAlt=""
                sizes="56px"
                className="size-14 rounded-[14px]"
                iconClassName="size-6"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-bold">{card.name}</span>
                {meta === '' ? null : (
                    <span className="truncate text-[13px] text-muted-foreground">
                        {meta}
                    </span>
                )}
                {distance === null ? null : (
                    <span className="text-[13px] font-semibold text-primary">
                        {t(`aroundMe.distance.${distance.unit}`, {
                            value: distance.value,
                        })}
                    </span>
                )}
            </span>
            <Link
                href={card.href}
                className={cn(
                    buttonVariants(),
                    'flex-none rounded-xl px-3.5 font-bold',
                )}
            >
                {t('map.go')}
            </Link>
        </section>
    );
}
