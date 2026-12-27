'use client';

import {
    Button,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
} from '@cocooning/design-system';
import { Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SheetDeletion } from '@/shared/ui/sheet-deletion';
import { GROCERIES_NAMESPACE } from '../../data/groceries-i18n-namespace';

type Props = {
    readonly name: string;
    readonly isDeleting: boolean;
    readonly isBusy: boolean;
    readonly isDeletionAsked: boolean;
    readonly onEdit: () => void;
    readonly onAskDeletion: () => void;
    readonly onConfirmDeletion: () => void;
    readonly onKeep: () => void;
};

// R7, decision 0085: the sheet of a product held down on the list, « Modifier » or « Supprimer » asked once more.
export function GroceryProductActionsSheetView(props: Props) {
    const { t } = useTranslation(GROCERIES_NAMESPACE);
    return (
        <>
            <DrawerHeader className="px-5 pt-3">
                <DrawerTitle className="text-xl">{props.name}</DrawerTitle>
                <DrawerDescription className="sr-only">
                    {t('productActions.description')}
                </DrawerDescription>
            </DrawerHeader>
            <div className="flex flex-col gap-4 overflow-y-auto px-5 pt-2 pb-6">
                <Button
                    variant="outline"
                    className="h-12 w-full text-base"
                    disabled={props.isBusy}
                    onClick={props.onEdit}
                >
                    <Pencil
                        aria-hidden="true"
                        className="size-5"
                    />
                    {t('productActions.edit')}
                </Button>
                <div className="flex flex-col gap-2">
                    {props.isDeletionAsked ? (
                        <p className="text-sm text-muted-foreground">
                            {t('productSheet.deletion.warning')}
                        </p>
                    ) : null}
                    <SheetDeletion
                        labels={{
                            ask: t('productSheet.deletion.ask'),
                            confirm: t('productSheet.deletion.confirm'),
                            deleting: t('productSheet.deletion.deleting'),
                            keep: t('productSheet.deletion.keep'),
                        }}
                        isPending={props.isDeleting}
                        isBusy={props.isBusy}
                        isDeletionAsked={props.isDeletionAsked}
                        onAskDeletion={props.onAskDeletion}
                        onConfirmDeletion={props.onConfirmDeletion}
                        onKeep={props.onKeep}
                    />
                </div>
            </div>
        </>
    );
}
