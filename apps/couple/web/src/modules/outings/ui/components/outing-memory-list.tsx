'use client';

import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import type { OutingMemoryItem } from '../../view-models/outing-memory-card.view-model';

// R12: the memories of a date, the most recent first, each with its day, its word and its photo.
export function OutingMemoryList({
    memories,
}: {
    readonly memories: readonly OutingMemoryItem[];
}) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    if (memories.length === 0) return null;
    return (
        <section className="flex flex-col gap-2">
            <h2 className="text-sm font-bold">{t('detail.memories')}</h2>
            <ul className="flex flex-col gap-2">
                {memories.map((memory) => (
                    <li
                        key={memory.outingMemoryId}
                        className="flex gap-3 rounded-2xl border border-border bg-card p-2.5"
                    >
                        {memory.photoSrc === null ? null : (
                            <span className="relative size-16 flex-none overflow-hidden rounded-xl">
                                <Image
                                    src={memory.photoSrc}
                                    alt={t('detail.memoryPhoto')}
                                    fill
                                    unoptimized
                                    sizes="64px"
                                    className="object-cover"
                                />
                            </span>
                        )}
                        <span className="flex min-w-0 flex-col gap-1">
                            <span className="text-xs font-bold tracking-wide text-primary uppercase">
                                {memory.day}
                            </span>
                            {memory.note === null ? null : (
                                <span className="text-sm text-muted-foreground italic">
                                    {t('memories.quote', { note: memory.note })}
                                </span>
                            )}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
