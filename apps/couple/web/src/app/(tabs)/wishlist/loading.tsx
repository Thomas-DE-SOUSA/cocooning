import { Skeleton } from '@cocooning/design-system';

// Shown while the tab reads the wishes (core-frontend.md rule 9): the title, the three views, the labels, two cards.
export default function WishlistLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-4 px-5 pt-10 pb-24">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-8 w-48 rounded-sm" />
            <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-48 rounded-2xl" />
                <Skeleton className="h-48 rounded-2xl" />
            </div>
        </main>
    );
}
