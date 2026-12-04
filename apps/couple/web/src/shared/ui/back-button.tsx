'use client';

import { ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Props = {
    readonly label: string;
    readonly fallbackHref: string;
};

// Back to the tab the page was opened from; a page opened first (from a notification) has no history to go back to.
export function BackButton({ label, fallbackHref }: Props) {
    const router = useRouter();
    const goBack = (): void => {
        if (window.history.length > 1) router.back();
        else router.push(fallbackHref);
    };
    return (
        <button
            type="button"
            aria-label={label}
            onClick={goBack}
            className="-ml-3 inline-flex size-11 shrink-0 items-center justify-center text-primary"
        >
            <ChevronLeft
                aria-hidden="true"
                className="size-6"
            />
        </button>
    );
}
