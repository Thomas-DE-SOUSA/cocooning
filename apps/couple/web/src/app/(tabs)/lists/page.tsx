import type { NoteListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    ListSectionTabs,
    loadNoteLists,
    NOTE_LISTS_NAMESPACE,
    NoteListsContainer,
    noteListKindOf,
    presentNoteListsPage,
    presentNoteListsQuery,
    presentNoteListsTabs,
} from '@/modules/notes';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import {
    loadWishlist,
    presentWishlistPage,
    presentWishlistView,
    WishlistContainer,
} from '@/modules/wishlist';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

type Props = { readonly searchParams: Promise<SearchParams> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(NOTE_LISTS_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// The "Listes" tab: Courses and Tâches are note lists (decision 0058); Envies is the wishlist module (decision 0062).
export default async function ListsPage({ searchParams }: Props) {
    const query = await searchParams;
    const section = presentNoteListsQuery(query);
    const kind = noteListKindOf(section);
    const t = await getServerTranslation(NOTE_LISTS_NAMESPACE);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-5 pt-10 pb-24">
            <h1 className="text-3xl font-semibold">{t('title')}</h1>
            {kind === null ? (
                <>
                    <ListSectionTabs tabs={presentNoteListsTabs(section)} />
                    <WishesSection query={query} />
                </>
            ) : (
                <NoteListsSection kind={kind} />
            )}
        </main>
    );
}

async function NoteListsSection({ kind }: { readonly kind: NoteListKind }) {
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        loadNoteLists(kind),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentNoteListsPage(kind, reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <NoteListsContainer
            key={kind}
            viewModel={page.viewModel}
        />
    );
}

async function WishesSection({ query }: { readonly query: SearchParams }) {
    const view = presentWishlistView(query);
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        loadWishlist(view),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentWishlistPage(view, reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <WishlistContainer
            key={view}
            viewModel={page.viewModel}
        />
    );
}
