'use client';

import { ChevronRight, ListChecks, Lock } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { NOTE_LISTS_NAMESPACE } from '../../data/note-lists-i18n-namespaces';
import type { NoteListCard } from '../../view-models/note-lists-screen.view-model';

type Props = { readonly card: NoteListCard };

// R28: a list of « Nos listes », with what is left to do, and a padlock when it is rien que pour moi.
export function NoteListCardRow({ card }: Props) {
    const { t } = useTranslation(NOTE_LISTS_NAMESPACE);
    const remaining =
        card.openItemCount === 0
            ? t('home.allDone')
            : t('home.remaining', { count: card.openItemCount });
    return (
        <li>
            <Link
                href={card.href}
                className="flex min-h-15 items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-2 focus-visible:outline-2 focus-visible:outline-ring"
            >
                <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center text-2xl"
                >
                    {card.emoji ?? (
                        <ListChecks className="size-5 text-muted-foreground" />
                    )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-semibold break-words">
                        {card.title}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {remaining}
                    </span>
                </span>
                {card.isPrivate ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                        <Lock
                            aria-hidden="true"
                            className="size-3"
                        />
                        {t('home.private')}
                    </span>
                ) : null}
                <ChevronRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground"
                />
            </Link>
        </li>
    );
}
