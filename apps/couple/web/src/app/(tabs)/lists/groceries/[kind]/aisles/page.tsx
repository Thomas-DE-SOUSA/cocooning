import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    GroceryAislesPageContainer,
    groceryListKindOf,
    loadGroceryList,
    presentGroceryListPage,
} from '@/modules/groceries';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';

type Props = { readonly params: Promise<{ readonly kind: string }> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation('generic');
    return { title: t('navigation.lists') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// « Rayons », common to every list, opened from one: the list it reads gives every aisle and product (R5), « OK » leads
// back to it (decision 0079).
export default async function GroceryAislesPage({ params }: Props) {
    const kind = groceryListKindOf((await params).kind);
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        kind === null ? Promise.resolve(null) : loadGroceryList(kind),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentGroceryListPage(kind, reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-5 pt-6 pb-24">
            <GroceryAislesPageContainer
                key={kind}
                viewModel={page.viewModel}
            />
        </main>
    );
}
