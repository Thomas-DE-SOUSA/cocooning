'use client';

import { Button, Spinner } from '@cocooning/design-system';

type Props = {
    readonly question: string;
    readonly description: string;
    readonly confirmLabel: string;
    readonly deletingLabel: string;
    readonly keepLabel: string;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly onConfirm: () => void;
    readonly onKeep: () => void;
};

// R12, R16: « Supprimer « … » ? » once more before a wish or an idea goes.
export function DeletionConfirm(props: Props) {
    return (
        <div className="flex flex-col gap-3">
            <p className="font-semibold">{props.question}</p>
            <p className="text-sm text-muted-foreground">{props.description}</p>
            <Button
                variant="destructive"
                className="h-13"
                disabled={props.isBusy}
                aria-busy={props.isPending}
                onClick={props.onConfirm}
            >
                {props.isPending ? (
                    <Spinner aria-label={props.deletingLabel} />
                ) : (
                    props.confirmLabel
                )}
            </Button>
            <Button
                variant="ghost"
                disabled={props.isBusy}
                onClick={props.onKeep}
            >
                {props.keepLabel}
            </Button>
        </div>
    );
}
