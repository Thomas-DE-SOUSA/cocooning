import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    loadOutings,
    OUTINGS_NAMESPACE,
    OutingsContainer,
    outingsMapStyles,
    presentOutingListMode,
    presentOutingsPage,
    presentOutingsView,
} from '@/modules/outings';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';
import { TabHeader } from '@/shared/ui/tab-header';

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

type Props = { readonly searchParams: Promise<SearchParams> };

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(OUTINGS_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// The Dates tab (decisions 0068, 0070, 0071): « Nos dates », « Mes dates » or « Souvenirs », picked by `?view=`; the
// first two as a list or, with `&mode=MAP`, as a map.
export default async function OutingsPage({ searchParams }: Props) {
    const params = await searchParams;
    const view = presentOutingsView(params);
    const [couple, reading, t, tGeneric] = await Promise.all([
        loadMyCouple(),
        loadOutings(),
        getServerTranslation(OUTINGS_NAMESPACE),
        getServerTranslation('generic'),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentOutingsPage(view, reading);
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3 px-5 pt-10 pb-24">
            <TabHeader
                title={t('title')}
                coupleLabel={tGeneric('navigation.couple')}
            />
            <OutingsContainer
                key={view}
                viewModel={page.viewModel}
                initialMode={presentOutingListMode(params)}
                mapStyles={outingsMapStyles()}
            />
        </main>
    );
}
