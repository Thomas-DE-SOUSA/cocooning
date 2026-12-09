'use client';

import { useTranslation } from 'react-i18next';
import { NOTE_LISTS_NAMESPACE } from '../../data/note-lists-i18n-namespaces';
import type { NoteListCard } from '../../view-models/note-lists-screen.view-model';
import { NoteListCardRow } from '../components/note-list-card';

type Props = { readonly lists: readonly NoteListCard[] };

// R28, decision 0077: « Nos listes » of the Lists tab, common ones and mine together, under the groceries.
export function NoteListsHomeView({ lists }: Props) {
    const { t } = useTranslation(NOTE_LISTS_NAMESPACE);
    return (
        <section
            aria-labelledby="note-lists-title"
            className="flex flex-col gap-2"
        >
            <h2
                id="note-lists-title"
                className="mx-1 text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >
                {t('home.title')}
            </h2>
            {lists.length === 0 ? (
                <p className="mx-1 text-muted-foreground">{t('home.empty')}</p>
            ) : (
                <ul className="flex flex-col gap-2">
                    {lists.map((card) => (
                        <NoteListCardRow
                            key={card.noteId}
                            card={card}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}
