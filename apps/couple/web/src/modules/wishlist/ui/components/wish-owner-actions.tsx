'use client';

import { cn, Spinner } from '@cocooning/design-system';
import { Lock, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import {
    type WishCommand,
    WishCommandEnum,
} from '../../view-models/wish-command.view-model';
import { DeletionConfirm } from './deletion-confirm';

type Props = {
    readonly title: string;
    readonly isSetAside: boolean;
    readonly pending: WishCommand | null;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onSetAside: () => void;
    readonly onRestore: () => void;
    readonly onEdit: () => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

const ROW =
    'flex min-h-16 w-full items-center gap-3.5 px-3.5 py-3 text-left focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50';

function ActionRow(props: {
    readonly icon: ReactNode;
    readonly label: string;
    readonly hint: string | null;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly className?: string;
    readonly onClick: () => void;
}) {
    return (
        <li className="border-border not-first:border-t">
            <button
                type="button"
                className={cn(ROW, props.className)}
                disabled={props.isBusy}
                aria-busy={props.isPending}
                onClick={props.onClick}
            >
                {props.isPending ? (
                    <Spinner aria-label={props.label} />
                ) : (
                    props.icon
                )}
                <span className="flex flex-1 flex-col gap-0.5">
                    <span className="font-semibold">{props.label}</span>
                    {props.hint === null ? null : (
                        <span className="text-sm text-muted-foreground">
                            {props.hint}
                        </span>
                    )}
                </span>
            </button>
        </li>
    );
}

// R5, R9, R11, R12: what the author does with her wish, from its long press or its page; deleting asks once more.
export function WishOwnerActions(props: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const icon = 'size-5.5 flex-none';
    if (props.isDeletionAsked) {
        return (
            <DeletionConfirm
                question={t('deletion.title', { title: props.title })}
                description={t('deletion.description')}
                confirmLabel={t('deletion.confirm')}
                deletingLabel={t('deletion.deleting')}
                keepLabel={t('deletion.keep')}
                isPending={props.pending === WishCommandEnum.DELETE}
                isBusy={props.isBusy}
                onConfirm={props.onConfirmDeletion}
                onKeep={props.onKeep}
            />
        );
    }
    return (
        <ul
            aria-label={t('actions.label')}
            className="rounded-2xl border border-border bg-card"
        >
            {props.isSetAside ? (
                <ActionRow
                    icon={
                        <RotateCcw
                            aria-hidden
                            className={icon}
                        />
                    }
                    label={t('actions.restore')}
                    hint={t('actions.restoreHint')}
                    isPending={props.pending === WishCommandEnum.RESTORE}
                    isBusy={props.isBusy}
                    onClick={props.onRestore}
                />
            ) : (
                <ActionRow
                    icon={
                        <Lock
                            aria-hidden
                            className={icon}
                        />
                    }
                    label={t('actions.setAside')}
                    hint={t('actions.setAsideHint')}
                    isPending={props.pending === WishCommandEnum.SET_ASIDE}
                    isBusy={props.isBusy}
                    onClick={props.onSetAside}
                />
            )}
            <ActionRow
                icon={
                    <Pencil
                        aria-hidden
                        className={icon}
                    />
                }
                label={t('actions.edit')}
                hint={null}
                isPending={false}
                isBusy={props.isBusy}
                onClick={props.onEdit}
            />
            <ActionRow
                icon={
                    <Trash2
                        aria-hidden
                        className={icon}
                    />
                }
                label={t('actions.delete')}
                hint={null}
                isPending={false}
                isBusy={props.isBusy}
                className="text-primary"
                onClick={props.onAskDeletion}
            />
        </ul>
    );
}
