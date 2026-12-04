import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import {
    GiftIdeaPageContainer,
    loadGiftIdea,
    presentGiftIdeaPage,
    WISHLIST_NAMESPACE,
} from '@/modules/wishlist';

type Props = { readonly params: Promise<{ readonly giftIdeaId: string }> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(WISHLIST_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// One of my gift ideas, under the tab bar with « Wishlist » active (decision 0066); the other partner is sent back.
export default async function GiftIdeaPage({ params }: Props) {
    const { giftIdeaId } = await params;
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        loadGiftIdea(giftIdeaId),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentGiftIdeaPage(reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3.5 px-5 pt-6 pb-6">
            <GiftIdeaPageContainer
                key={giftIdeaId}
                viewModel={page.viewModel}
            />
        </main>
    );
}
