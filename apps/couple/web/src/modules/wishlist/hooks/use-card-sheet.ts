import { toast } from '@cocooning/design-system';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import type { CardSheetGateway } from '../gateways/ports/card-sheet.gateway';
import { presentNewWish } from '../presenters/wish-form.presenter';
import {
    type SheetKeys,
    type SheetTarget,
    WishSheetModeEnum,
} from '../view-models/wish-sheet.view-model';
import { useWishForm } from './use-wish-form';
import { useWishLinkFill } from './use-wish-link-fill';
import { useWishPhotoChoice } from './use-wish-photo-choice';
import { useWishSave } from './use-wish-save';
import { useWishSheetFeedback } from './use-wish-sheet-feedback';

type Options = {
    readonly gateway: CardSheetGateway;
    readonly target: SheetTarget;
    readonly keys: SheetKeys;
    readonly onClose: () => void;
};

// Composition hook of the sheet of a wish or an idea (R2, R3, R14): the form, its photo, « Remplir » and the save.
export function useCardSheet({ gateway, target, keys, onClose }: Options) {
    const { t } = useTranslation(WISHLIST_NAMESPACE);
    const isEdition = target.mode === WishSheetModeEnum.EDIT;
    const form = useWishForm(isEdition ? target.formInput : presentNewWish());
    const photo = useWishPhotoChoice(
        isEdition ? target.photoSrc : null,
        useCallback((refusalKey: string) => toast.error(t(refusalKey)), [t]),
    );
    const fill = useWishLinkFill({
        gateway,
        form,
        onImage: photo.takeLinkImage,
    });
    const feedback = useWishSheetFeedback(keys, isEdition, onClose);
    const saving = useWishSave({ gateway, target, ...feedback });
    return {
        isEdition,
        form,
        photoField: {
            choice: photo.choice,
            inputRef: photo.inputRef,
            onPick: photo.openPicker,
            onFile: photo.pickFile,
            onRemove: photo.remove,
        },
        fill,
        isSaving: saving.isSaving,
        submit: (values: Parameters<typeof saving.save>[0]) =>
            saving.save(values, photo.choice),
    };
}
