import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import {
    loadWishlist,
    presentWishlistPage,
    presentWishlistView,
    WISHLIST_NAMESPACE,
    WishlistContainer,
} from '@/modules/wishlist';
import { TabHeader } from '@/shared/ui/tab-header';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

type Props = { readonly searchParams: Promise<SearchParams> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(WISHLIST_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// The Wishlist tab (decisions 0062, 0063, 0066): « Mes envies », « Ses envies », « Mes idées » or « À offrir », picked by
// `?view=`.
export default async function WishlistPage({ searchParams }: Props) {
    const view = presentWishlistView(await searchParams);
    const [couple, reading, t, tGeneric] = await Promise.all([
        loadMyCouple(),
        loadWishlist(view),
        getServerTranslation(WISHLIST_NAMESPACE),
        getServerTranslation('generic'),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentWishlistPage(view, reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-5 pt-10 pb-24">
            <TabHeader
                title={t('title')}
                coupleLabel={tGeneric('navigation.couple')}
            />
            <WishlistContainer
                key={view}
                viewModel={page.viewModel}
            />
        </main>
    );
}
