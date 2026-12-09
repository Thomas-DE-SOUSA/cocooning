'use client';

import { Button, Spinner } from '@cocooning/design-system';
import { Trash2 } from 'lucide-react';

export type SheetDeletionLabels = {
    readonly ask: string;
    readonly confirm: string;
    readonly deleting: string;
    readonly keep: string;
};

type Props = {
    readonly labels: SheetDeletionLabels;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

const FULL_WIDTH = 'h-12 w-full text-base';

// Deleting from a sheet (R9, R19 of agenda; R7 of groceries): it asks once more, since it disappears for both. Full-width buttons
// under a rule, stacked: « Supprimer pour nous deux » does not fit half of a 390 px phone.
export function SheetDeletion({ labels, ...props }: Props) {
    return (
        <div className="flex flex-col gap-2 border-t border-border pt-6">
            {props.isDeletionAsked ? (
                <>
                    <Button
                        variant="destructive"
                        className={FULL_WIDTH}
                        disabled={props.isBusy}
                        aria-busy={props.isPending}
                        onClick={props.onConfirmDeletion}
                    >
                        {props.isPending ? (
                            <Spinner aria-label={labels.deleting} />
                        ) : (
                            labels.confirm
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        className={FULL_WIDTH}
                        disabled={props.isBusy}
                        onClick={props.onKeep}
                    >
                        {labels.keep}
                    </Button>
                </>
            ) : (
                <Button
                    variant="outline"
                    className={`${FULL_WIDTH} text-destructive`}
                    disabled={props.isBusy}
                    onClick={props.onAskDeletion}
                >
                    <Trash2
                        aria-hidden="true"
                        className="size-5"
                    />
                    {labels.ask}
                </Button>
            )}
        </div>
    );
}
