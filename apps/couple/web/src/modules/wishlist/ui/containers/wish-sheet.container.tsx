'use client';

import { SHEET_KEYS } from '../../data/sheet-keys';
import { wishSheetGateway } from '../../gateways';
import { useWishSheet } from '../../hooks/use-wish-sheet';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import {
    CardKindEnum,
    type SheetTarget,
} from '../../view-models/wish-sheet.view-model';
import { WishSheetView } from '../views/wish-sheet.view';
import { NewWishLabelDrawerContainer } from './new-wish-label-drawer.container';

type Props = {
    readonly target: SheetTarget;
    readonly labels: readonly WishLabelItem[];
    readonly onClose: () => void;
};

// The wish sheet inside its drawer, with the nested sheet of a new label above it (decision 0057).
export function WishSheetContainer({ target, labels, onClose }: Props) {
    const sheet = useWishSheet({
        gateway: wishSheetGateway,
        target,
        labels,
        onClose,
    });
    return (
        <>
            <WishSheetView
                keys={SHEET_KEYS[CardKindEnum.WISH]}
                isEdition={sheet.isEdition}
                form={sheet.form}
                labelPicker={{
                    labels: sheet.labels,
                    onNewLabel: sheet.newLabel.open,
                }}
                photo={sheet.photoField}
                isFilling={sheet.fill.isFilling}
                isSaving={sheet.isSaving}
                onFill={sheet.fill.fill}
                onCancel={onClose}
                onSubmit={sheet.submit}
            />
            <NewWishLabelDrawerContainer
                isOpen={sheet.newLabel.isOpen}
                opening={sheet.newLabel.opening}
                labels={sheet.labels}
                onClose={sheet.newLabel.close}
                onCreated={sheet.newLabel.onDone}
            />
        </>
    );
}
