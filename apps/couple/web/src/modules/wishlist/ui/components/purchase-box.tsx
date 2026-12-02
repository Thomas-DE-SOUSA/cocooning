'use client';

import { cn, Spinner } from '@cocooning/design-system';
import { Check } from 'lucide-react';

type Props = {
    readonly label: string;
    readonly isPurchased: boolean;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly onToggle: () => void;
};

// R8: « Acheté », a box of 26 px in a target of 56, filled in sage once ticked; the other never sees it.
export function PurchaseBox({
    label,
    isPurchased,
    isPending,
    isBusy,
    onToggle,
}: Props) {
    return (
        <button
            type="button"
            aria-pressed={isPurchased}
            aria-busy={isPending}
            disabled={isBusy}
            onClick={onToggle}
            className="flex min-h-14 min-w-14 flex-none flex-col items-center justify-center gap-1 self-center text-xs font-semibold text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        >
            <span
                className={cn(
                    'flex size-6.5 items-center justify-center rounded-lg',
                    isPurchased
                        ? 'bg-label-sage text-primary-foreground'
                        : 'border-2 border-input',
                )}
            >
                {isPending ? (
                    <Spinner
                        aria-hidden
                        className="size-3.5"
                    />
                ) : isPurchased ? (
                    <Check
                        aria-hidden
                        strokeWidth={3.2}
                        className="size-3.5"
                    />
                ) : null}
            </span>
            {label}
        </button>
    );
}
