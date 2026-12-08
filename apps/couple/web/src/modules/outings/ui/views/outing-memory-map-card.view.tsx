'use client';

import { buttonVariants, cn } from '@cocooning/design-system';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingMemoryCard } from '../../view-models/outing-memory-card.view-model';
import { areaWords } from '../components/area-words';
import { LabelTile } from '../components/label-tile';
import { PrivateMemoryBadge } from '../components/private-memory-badge';

type Props = { readonly memory: OutingMemoryCard };

const META_SEPARATOR = ' · ';

// R12, R13, R15: the memory of the pin touched (with its badge when I kept it for me), at the bottom of the map: its photo, the day we did it, « Revoir » to its page.
export function OutingMemoryMapCardView({ memory }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    const meta = [memory.label?.name ?? null, areaWords(t, memory.areaText)]
        .filter((part): part is string => part !== null)
        .join(META_SEPARATOR);
    return (
        <section
            aria-label={memory.name}
            className="absolute inset-x-3 bottom-8 z-10 flex items-center gap-3 rounded-[18px] border border-border bg-card p-3 shadow-xl"
        >
            <LabelTile
                label={memory.label}
                photoSrc={memory.photoSrc}
                photoAlt=""
                sizes="56px"
                className="size-14 rounded-[14px]"
                iconClassName="size-6"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                    <span className="truncate font-bold">{memory.name}</span>
                    {memory.isPrivate ? <PrivateMemoryBadge /> : null}
                </span>
                {meta === '' ? null : (
                    <span className="truncate text-[13px] text-muted-foreground">
                        {meta}
                    </span>
                )}
                <span className="truncate text-[13px] font-semibold text-primary">
                    {t('map.doneOn', { day: memory.latest.day })}
                </span>
            </span>
            <Link
                href={memory.href}
                className={cn(
                    buttonVariants(),
                    'flex-none rounded-xl px-3.5 font-bold',
                )}
            >
                {t('map.revisit')}
            </Link>
        </section>
    );
}
