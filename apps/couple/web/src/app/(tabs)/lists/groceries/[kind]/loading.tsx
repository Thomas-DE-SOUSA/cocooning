import { Skeleton } from '@cocooning/design-system';

// Shown while a grocery list is read (core-frontend.md rule 9): the head, the segment, three aisles.
export default function GroceryListLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-5 pt-6 pb-24">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-14 rounded-2xl" />
            <Skeleton className="h-14 rounded-2xl" />
        </main>
    );
}
