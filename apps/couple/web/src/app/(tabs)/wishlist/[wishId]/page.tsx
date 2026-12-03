import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import {
    loadWish,
    presentWishPage,
    WISHLIST_NAMESPACE,
    WishPageContainer,
} from '@/modules/wishlist';

type Props = { readonly params: Promise<{ readonly wishId: string }> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(WISHLIST_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// A wish, mine or the other's, under the tab bar with « Wishlist » active (decisions 0062, 0063).
export default async function WishPage({ params }: Props) {
    const { wishId } = await params;
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        loadWish(wishId),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentWishPage(reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3.5 px-5 pt-6 pb-6">
            <WishPageContainer
                key={wishId}
                viewModel={page.viewModel}
            />
        </main>
    );
}
