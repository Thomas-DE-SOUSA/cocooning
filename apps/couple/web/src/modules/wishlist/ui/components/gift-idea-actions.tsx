'use client';

import { Button } from '@cocooning/design-system';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CommandButton } from '@/shared/ui/command-button';
import { WISHLIST_NAMESPACE } from '../../data/wishlist-i18n-namespace';
import {
    type GiftIdeaCommand,
    GiftIdeaCommandEnum,
} from '../../view-models/gift-idea-command.view-model';
import { DeletionConfirm } from './deletion-confirm';

type Props = {
    readonly title: string;
    readonly planned: boolean;
    readonly pending: GiftIdeaCommand | null;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onPlan: () => void;
    readonly onUnplan: () => void;
    readonly onEdit: () => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

// R15, R16: « Je vais l'offrir » or « Je ne vais plus l'offrir », then « Modifier » and « Supprimer », which asks once
// more.
export function GiftIdeaActions(props: Props) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    if (props.isDeletionAsked) {
        return (
            <DeletionConfirm
                question={t('deletion.title', { title: props.title })}
                description={t('ideas.deletion.description')}
                confirmLabel={t('deletion.confirm')}
                deletingLabel={t('deletion.deleting')}
                keepLabel={t('deletion.keep')}
                isPending={props.pending === GiftIdeaCommandEnum.DELETE}
                isBusy={props.isBusy}
                onConfirm={props.onConfirmDeletion}
                onKeep={props.onKeep}
            />
        );
    }
    return (
        <div className="flex flex-col gap-2">
            {props.planned ? (
                <CommandButton
                    variant="outline"
                    label={t('ideas.detail.unplan')}
                    pendingLabel={t('ideas.detail.pending')}
                    isPending={props.pending === GiftIdeaCommandEnum.UNPLAN}
                    isBusy={props.isBusy}
                    onClick={props.onUnplan}
                />
            ) : (
                <CommandButton
                    variant="primary"
                    label={t('ideas.detail.plan')}
                    pendingLabel={t('ideas.detail.pending')}
                    isPending={props.pending === GiftIdeaCommandEnum.PLAN}
                    isBusy={props.isBusy}
                    onClick={props.onPlan}
                />
            )}
            <div className="grid grid-cols-2 gap-2">
                <Button
                    variant="outline"
                    disabled={props.isBusy}
                    onClick={props.onEdit}
                >
                    <Pencil aria-hidden />
                    {t('actions.edit')}
                </Button>
                <Button
                    variant="outline"
                    className="text-primary"
                    disabled={props.isBusy}
                    onClick={props.onAskDeletion}
                >
                    <Trash2 aria-hidden />
                    {t('actions.delete')}
                </Button>
            </div>
        </div>
    );
}
