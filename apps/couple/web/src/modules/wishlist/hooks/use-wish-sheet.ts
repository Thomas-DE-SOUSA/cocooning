import { useCallback } from 'react';
import { SHEET_KEYS } from '../data/sheet-keys';
import type { WishSheetGateway } from '../gateways/ports/wish-sheet.gateway';
import { mergeWishLabels } from '../presenters/wish-labels.presenter';
import type { WishLabelItem } from '../view-models/wish-label.view-model';
import {
    CardKindEnum,
    type SheetTarget,
} from '../view-models/wish-sheet.view-model';
import { useCardSheet } from './use-card-sheet';
import { useNewWishLabel } from './use-new-wish-label';

type Options = {
    readonly gateway: WishSheetGateway;
    readonly target: SheetTarget;
    readonly labels: readonly WishLabelItem[];
    readonly onClose: () => void;
};

// Composition hook of the wish sheet: the sheet of any card, plus a new label picked at once (R6).
export function useWishSheet({ gateway, target, labels, onClose }: Options) {
    const sheet = useCardSheet({
        gateway,
        target,
        keys: SHEET_KEYS[CardKindEnum.WISH],
        onClose,
    });
    const { form } = sheet;
    const newLabel = useNewWishLabel(
        useCallback(
            (label: WishLabelItem) =>
                form.setValue('labelId', label.wishLabelId, {
                    shouldDirty: true,
                }),
            [form],
        ),
    );
    return {
        ...sheet,
        newLabel,
        labels: mergeWishLabels(labels, newLabel.created),
    };
}
