'use client';

import { Button, Spinner } from '@cocooning/design-system';

type Props = {
    readonly label: string;
    readonly pendingLabel: string;
    readonly isPending: boolean;
};

// The submit button of a sheet, in a footer out of the scrolling fields: full width, 56 px (decision 0063).
export function SheetFooterButton({ label, pendingLabel, isPending }: Props) {
    return (
        <div className="shrink-0 border-t border-border bg-card px-4 pt-3 pb-3">
            <Button
                type="submit"
                className="h-14 w-full rounded-xl text-[17px] font-bold"
                disabled={isPending}
                aria-busy={isPending}
            >
                {isPending ? <Spinner aria-label={pendingLabel} /> : label}
            </Button>
        </div>
    );
}
