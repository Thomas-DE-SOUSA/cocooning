'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingMemoryCard } from '../../view-models/outing-memory-card.view-model';
import { LabelTile } from '../components/label-tile';
import { PrivateMemoryBadge } from '../components/private-memory-badge';

type Props = { readonly memories: readonly OutingMemoryCard[] };

// R12, R13: « Souvenirs », each date done by its most recent memory; those I kept for me carry a badge.
export function OutingMemoriesView({ memories }: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    if (memories.length === 0) {
        return (
            <p className="mx-1 text-muted-foreground">{t('memories.empty')}</p>
        );
    }
    return (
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
                            <span className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold tracking-wide text-primary uppercase">
                                    {memory.latest.day}
                                </span>
                                {memory.isPrivate ? (
                                    <PrivateMemoryBadge />
                                ) : null}
                            </span>
                            <span className="font-semibold">{memory.name}</span>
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
    );
}
