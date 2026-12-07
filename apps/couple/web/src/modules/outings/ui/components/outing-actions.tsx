'use client';

import { Button, Spinner } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import {
    type OutingCommand,
    OutingCommandEnum,
} from '../../view-models/outing-command.view-model';
import { DeletionConfirm } from './deletion-confirm';

type Props = {
    readonly name: string;
    readonly isDone: boolean;
    readonly isShared: boolean;
    readonly pending: OutingCommand | null;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onDone: () => void;
    readonly onRevisit: () => void;
    readonly onEdit: () => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

const SECONDARY = 'h-12 rounded-[14px] text-[15px] font-semibold';

// R12, R14: « On l'a fait » on a date to do, « On y retourne » on a date done; then « Modifier » and « Supprimer »,
// which asks once more.
export function OutingActions(props: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    if (props.isDeletionAsked) {
        return (
            <DeletionConfirm
                question={t('deletion.title', { name: props.name })}
                description={t(
                    props.isShared
                        ? 'deletion.description'
                        : 'deletion.descriptionPrivate',
                )}
                confirmLabel={t('deletion.confirm')}
                deletingLabel={t('deletion.deleting')}
                keepLabel={t('deletion.keep')}
                isPending={props.pending === OutingCommandEnum.DELETE}
                isBusy={props.isBusy}
                onConfirm={props.onConfirmDeletion}
                onKeep={props.onKeep}
            />
        );
    }
    const isRevisiting = props.pending === OutingCommandEnum.REVISIT;
    return (
        <div className="flex flex-col gap-2.5">
            <Button
                className="h-14 rounded-2xl text-[17px] font-bold"
                disabled={props.isBusy}
                aria-busy={isRevisiting}
                onClick={props.isDone ? props.onRevisit : props.onDone}
            >
                {isRevisiting ? (
                    <Spinner aria-label={t('detail.revisit')} />
                ) : (
                    t(props.isDone ? 'detail.revisit' : 'detail.done')
                )}
            </Button>
            <div className="grid grid-cols-2 gap-2.5">
                <Button
                    variant="outline"
                    className={`${SECONDARY} text-primary`}
                    disabled={props.isBusy}
                    onClick={props.onEdit}
                >
                    {t('detail.edit')}
                </Button>
                <Button
                    variant="outline"
                    className={`${SECONDARY} text-destructive`}
                    disabled={props.isBusy}
                    onClick={props.onAskDeletion}
                >
                    {t('detail.delete')}
                </Button>
            </div>
        </div>
    );
}
