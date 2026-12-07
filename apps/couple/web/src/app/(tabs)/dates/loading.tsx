import { Skeleton } from '@cocooning/design-system';

// Shown while the tab reads the dates (core-frontend.md rule 9): the title, the three views, the search, three cards.
export default function OutingsLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3 px-5 pt-10 pb-24">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-12 w-full rounded-[14px]" />
            <Skeleton className="h-12 w-full rounded-[14px]" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
        </main>
    );
}
