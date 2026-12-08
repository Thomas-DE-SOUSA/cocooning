'use client';

import { Button } from '@cocooning/design-system';
import { CommandButton } from '@/shared/ui/command-button';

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

// R9, R19: either partner deletes what they share; it asks once more, since it disappears for both.
export function SheetDeletion({ labels, ...props }: Props) {
    if (!props.isDeletionAsked) {
        return (
            <Button
                variant="ghost"
                className="self-start text-destructive"
                disabled={props.isBusy}
                onClick={props.onAskDeletion}
            >
                {labels.ask}
            </Button>
        );
    }
    return (
        <div className="flex flex-wrap gap-2">
            <CommandButton
                variant="destructive"
                label={labels.confirm}
                pendingLabel={labels.deleting}
                isPending={props.isPending}
                isBusy={props.isBusy}
                onClick={props.onConfirmDeletion}
            />
            <CommandButton
                variant="ghost"
                label={labels.keep}
                pendingLabel={labels.keep}
                isPending={false}
                isBusy={props.isBusy}
                onClick={props.onKeep}
            />
        </div>
    );
}
