import { toParisDay } from '@cocooning/couple-client-business-logic/outings';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    loadOuting,
    OUTINGS_NAMESPACE,
    OutingPageContainer,
    presentOutingPage,
} from '@/modules/outings';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';

type Props = { readonly params: Promise<{ readonly outingId: string }> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(OUTINGS_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// A date, ours or mine, under the tab bar with « Dates » active (decision 0070); today in Paris starts « On l'a fait ».
export default async function OutingPage({ params }: Props) {
    const { outingId } = await params;
    const [couple, reading] = await Promise.all([
        loadMyCouple(),
        loadOuting(outingId),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentOutingPage(reading, toParisDay(new Date()));
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3 px-5 pb-6">
            <OutingPageContainer
                key={outingId}
                viewModel={page.viewModel}
            />
        </main>
    );
}
