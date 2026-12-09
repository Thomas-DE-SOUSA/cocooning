import { Skeleton } from '@cocooning/design-system';

// Shown while a list of « Nos listes » is read (core-frontend.md rule 9): the way back, the title, the editor.
export default function NoteListLoading() {
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3.5 px-5 pt-6 pb-6">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-64 rounded-2xl" />
        </main>
    );
}
