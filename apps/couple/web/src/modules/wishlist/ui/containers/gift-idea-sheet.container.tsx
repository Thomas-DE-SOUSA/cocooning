'use client';

import { SHEET_KEYS } from '../../data/sheet-keys';
import { giftIdeaSheetGateway } from '../../gateways';
import { useCardSheet } from '../../hooks/use-card-sheet';
import {
    CardKindEnum,
    type SheetTarget,
} from '../../view-models/wish-sheet.view-model';
import { WishSheetView } from '../views/wish-sheet.view';

type Props = {
    readonly target: SheetTarget;
    readonly onClose: () => void;
};

const KEYS = SHEET_KEYS[CardKindEnum.GIFT_IDEA];

// « Nouvelle idée » or « Modifier l'idée » (R14): the sheet of a wish without labels.
export function GiftIdeaSheetContainer({ target, onClose }: Props) {
    const sheet = useCardSheet({
        gateway: giftIdeaSheetGateway,
        target,
        keys: KEYS,
        onClose,
    });
    return (
        <WishSheetView
            keys={KEYS}
            isEdition={sheet.isEdition}
            form={sheet.form}
            labelPicker={null}
            photo={sheet.photoField}
            isFilling={sheet.fill.isFilling}
            isSaving={sheet.isSaving}
            onFill={sheet.fill.fill}
            onCancel={onClose}
            onSubmit={sheet.submit}
        />
    );
}
