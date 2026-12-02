'use client';

import { wishSheetGateway } from '../../gateways';
import { useWishSheet } from '../../hooks/use-wish-sheet';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { WishSheetTarget } from '../../view-models/wish-sheet.view-model';
import { WishSheetView } from '../views/wish-sheet.view';
import { NewWishLabelDrawerContainer } from './new-wish-label-drawer.container';

type Props = {
    readonly target: WishSheetTarget;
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
                isEdition={sheet.isEdition}
                form={sheet.form}
                labels={sheet.labels}
                photo={{
                    choice: sheet.photo.choice,
                    inputRef: sheet.photo.inputRef,
                    onPick: sheet.photo.openPicker,
                    onFile: sheet.photo.pickFile,
                    onRemove: sheet.photo.remove,
                }}
                isFilling={sheet.fill.isFilling}
                isSaving={sheet.isSaving}
                onFill={sheet.fill.fill}
                onNewLabel={sheet.newLabel.open}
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
