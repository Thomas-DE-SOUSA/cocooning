'use client';

import { Button } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { OUTINGS_NAMESPACE } from '../../data/outings-i18n-namespace';
import { DeletionConfirm } from './deletion-confirm';

type Props = {
    readonly isDeletable: boolean;
    readonly isPending: boolean;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

// R8: Restaurant stays, it opens the cuisine; any other label asks once more before it goes for both of us.
export function OutingLabelDeletion(props: Props) {
    const { t } = useTranslation(OUTINGS_NAMESPACE);
    if (!props.isDeletable) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('labelSheet.restaurantKept')}
            </p>
        );
    }
    if (props.isDeletionAsked) {
        return (
            <DeletionConfirm
                question={t('labelSheet.delete')}
                description={t('labelSheet.deleteDescription')}
                confirmLabel={t('labelSheet.deleteConfirm')}
                deletingLabel={t('labelSheet.deleting')}
                keepLabel={t('labelSheet.keep')}
                isPending={props.isPending}
                isBusy={props.isBusy}
                onConfirm={props.onConfirmDeletion}
                onKeep={props.onKeep}
            />
        );
    }
    return (
        <Button
            variant="ghost"
            className="self-start text-destructive"
            disabled={props.isBusy}
            onClick={props.onAskDeletion}
        >
            {t('labelSheet.delete')}
        </Button>
    );
}
