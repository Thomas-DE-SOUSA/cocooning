import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    GroceryListsContainer,
    loadGroceryLists,
    presentGroceryListsPage,
} from '@/modules/groceries';
import {
    loadNoteLists,
    NOTE_LISTS_NAMESPACE,
    NoteListsContainer,
    presentNoteListsPage,
} from '@/modules/notes';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import { TabHeader } from '@/shared/ui/tab-header';

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(NOTE_LISTS_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// The Lists tab (decisions 0077, 0079): the two grocery lists of the groceries module, then « Nos listes » of the
// notes module, composed here (decision 0011).
export default async function ListsPage() {
    const [couple, groceries, lists, t, tGeneric] = await Promise.all([
        loadMyCouple(),
        loadGroceryLists(),
        loadNoteLists(),
        getServerTranslation(NOTE_LISTS_NAMESPACE),
        getServerTranslation('generic'),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const groceryPage = presentGroceryListsPage(groceries);
    if (groceryPage.redirectTo !== null) redirect(groceryPage.redirectTo);
    const listsPage = presentNoteListsPage(lists);
    if (listsPage.redirectTo !== null) redirect(listsPage.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-6 px-5 pt-10 pb-24">
            <TabHeader
                title={t('title')}
                coupleLabel={tGeneric('navigation.couple')}
            />
            <GroceryListsContainer viewModel={groceryPage.viewModel} />
            <NoteListsContainer viewModel={listsPage.viewModel} />
        </main>
    );
}
