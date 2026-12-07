'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingMemoryCard } from '../../view-models/outing-memory-card.view-model';
import { LabelTile } from '../components/label-tile';

type Props = {
    readonly memoryCount: number;
    readonly memories: readonly OutingMemoryCard[];
};

// R12: « Souvenirs », how many we have together, then each date done by its most recent memory.
export function OutingMemoriesView({ memoryCount, memories }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    if (memories.length === 0) {
        return (
            <p className="mx-1 text-muted-foreground">{t('memories.empty')}</p>
        );
    }
    return (
        <>
            <p className="mx-1 mt-1 text-[13px] font-semibold text-muted-foreground">
                {t('memories.count', { count: memoryCount })}
            </p>
            <ul
                aria-label={t('views.MEMORIES')}
                className="flex flex-col gap-3"
            >
                {memories.map((memory) => (
                    <li key={memory.outingId}>
                        <Link
                            href={memory.href}
                            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring"
                        >
                            <LabelTile
                                label={memory.label}
                                photoSrc={memory.photoSrc}
                                photoAlt=""
                                sizes="100vw"
                                className="h-24 w-full"
                                iconClassName="size-7"
                            />
                            <span className="flex flex-col gap-1 px-3.5 py-3">
                                <span className="text-xs font-bold tracking-wide text-primary uppercase">
                                    {memory.latest.day}
                                </span>
                                <span className="font-semibold">
                                    {memory.name}
                                </span>
                                {memory.latest.note === null ? null : (
                                    <span className="text-sm text-muted-foreground italic">
                                        {t('memories.quote', {
                                            note: memory.latest.note,
                                        })}
                                    </span>
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
