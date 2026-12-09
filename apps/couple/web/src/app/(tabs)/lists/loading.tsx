import { Skeleton } from '@cocooning/design-system';

// Shown while the tab reads the lists (core-frontend.md rule 9): the title, the two grocery cards, two of « Nos listes ».
export default function ListsLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-6 px-5 pt-10 pb-24">
            <Skeleton className="h-9 w-28" />
            <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-32 rounded-2xl" />
                <Skeleton className="h-32 rounded-2xl" />
            </div>
            <div className="flex flex-col gap-2">
                <Skeleton className="h-15 rounded-2xl" />
                <Skeleton className="h-15 rounded-2xl" />
            </div>
        </main>
    );
}
