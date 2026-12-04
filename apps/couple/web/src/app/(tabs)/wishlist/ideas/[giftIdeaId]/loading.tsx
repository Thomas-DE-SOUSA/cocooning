import { Skeleton } from '@cocooning/design-system';

// Shown while the page reads my idea (core-frontend.md rule 9): the way back, the photo, the title, the details.
export default function GiftIdeaLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3.5 px-5 pt-6 pb-6">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-57.5 w-full rounded-[20px]" />
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-17 w-full rounded-2xl" />
        </main>
    );
}
