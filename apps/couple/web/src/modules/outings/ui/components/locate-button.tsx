'use client';

import { Spinner } from '@cocooning/design-system';
import { Navigation } from 'lucide-react';

type Props = {
    readonly label: string;
    readonly pendingLabel: string;
    readonly isPending: boolean;
    readonly onClick: () => void;
};

// R16: « Autour de moi », the 48 px button at the top right of the map; it spins while the phone looks for me.
export function LocateButton({
    label,
    pendingLabel,
    isPending,
    onClick,
}: Props) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-busy={isPending}
            disabled={isPending}
            onClick={onClick}
            className="absolute top-3 right-3 z-10 flex size-12 items-center justify-center rounded-[14px] border border-border bg-card text-primary shadow-lg focus-visible:outline-2 focus-visible:outline-ring"
        >
            {isPending ? (
                <Spinner
                    aria-label={pendingLabel}
                    className="size-5.5"
                />
            ) : (
                <Navigation
                    aria-hidden
                    className="size-5.5"
                />
            )}
        </button>
    );
}
