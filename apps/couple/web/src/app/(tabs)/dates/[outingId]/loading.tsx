import { Skeleton } from '@cocooning/design-system';

// Shown while the page reads the date (core-frontend.md rule 9): the photo, the name, the address, the actions.
export default function OutingLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3 px-5 pb-6">
            <Skeleton className="-mx-5 h-55 rounded-none" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="mt-auto h-14 rounded-2xl" />
        </main>
    );
}
