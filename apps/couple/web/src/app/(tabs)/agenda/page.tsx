import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    AGENDA_NAMESPACE,
    AgendaContainer,
    loadAgendaEvents,
    loadCalendarLabels,
    loadCalendarTasks,
    presentAgendaPage,
    presentAgendaQuery,
    presentAgendaRanges,
    presentToday,
} from '@/modules/agenda';
import { loadMyCouple, resolveHomeDestination } from '@/modules/pairing';

type Props = {
    readonly searchParams: Promise<
        Readonly<Record<string, string | string[] | undefined>>
    >;
};

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(AGENDA_NAMESPACE);
    return { title: t('title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// The "Agenda" tab: the month shown fills the screen between the header and the tab bar, swiped from month to month
// (decision 0084), its events coloured by label; the chosen day opens a sheet with its events and tasks (decision 0075).
// Keyed by the month read: reading the same month again keeps the chosen day and its sheet.
export default async function AgendaPage({ searchParams }: Props) {
    const today = presentToday(new Date());
    const query = presentAgendaQuery(await searchParams, today);
    const [couple, events, labels, tasks] = await Promise.all([
        loadMyCouple(),
        loadAgendaEvents(presentAgendaRanges(query)),
        loadCalendarLabels(),
        loadCalendarTasks(),
    ]);
    const destination = resolveHomeDestination(couple);
    if (destination !== null) redirect(destination);
    const page = presentAgendaPage({
        couple,
        events,
        labels,
        tasks,
        query,
        today,
    });
    if (page.redirectTo !== null) redirect(page.redirectTo);
    return (
        <main className="mx-auto flex h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] w-full max-w-lg flex-col gap-3 overflow-hidden pt-8">
            <AgendaContainer
                key={query.month}
                viewModel={page.viewModel}
            />
        </main>
    );
}
