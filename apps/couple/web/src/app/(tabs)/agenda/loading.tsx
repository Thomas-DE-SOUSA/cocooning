import { Skeleton } from '@cocooning/design-system';

// Shown while the page reads the agenda (core-frontend.md rule 9): the title of the month, the grid that fills the
// screen, the chosen day at the bottom (decision 0084).
export default function AgendaLoading() {
    return (
        <main className="mx-auto flex h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] w-full max-w-lg flex-col gap-3 overflow-hidden pt-8">
            <div className="flex items-center justify-between gap-3 px-5">
                <Skeleton className="h-9 w-44" />
                <Skeleton className="size-11 rounded-full" />
            </div>
            <Skeleton className="mx-1 min-h-0 flex-1 rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-t-[22px] rounded-b-none" />
        </main>
    );
}
