import { toast } from '@cocooning/design-system';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { WISHLIST_NAMESPACE } from '../data/wishlist-i18n-namespace';
import type { WishSheetGateway } from '../gateways/ports/wish-sheet.gateway';
import { presentNewWish } from '../presenters/wish-form.presenter';
import { mergeWishLabels } from '../presenters/wish-labels.presenter';
import type { WishLabelItem } from '../view-models/wish-label.view-model';
import {
    type WishSheetTarget,
    WishSheetModeEnum,
} from '../view-models/wish-sheet.view-model';
import { useNewWishLabel } from './use-new-wish-label';
import { useWishForm } from './use-wish-form';
import { useWishLinkFill } from './use-wish-link-fill';
import { useWishPhotoChoice } from './use-wish-photo-choice';
import { useWishSave } from './use-wish-save';
import { useWishSheetFeedback } from './use-wish-sheet-feedback';

type Options = {
    readonly gateway: WishSheetGateway;
    readonly target: WishSheetTarget;
    readonly labels: readonly WishLabelItem[];
    readonly onClose: () => void;
};

// Composition hook of the wish sheet: the form, its photo, « Remplir », a new label, and the save.
export function useWishSheet({ gateway, target, labels, onClose }: Options) {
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
    const feedback = useWishSheetFeedback(isEdition, onClose);
    const saving = useWishSave({ gateway, target, ...feedback });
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
        isEdition,
        form,
        photo,
        fill,
        newLabel,
        labels: mergeWishLabels(labels, newLabel.created),
        isSaving: saving.isSaving,
        submit: (values: Parameters<typeof saving.save>[0]) =>
            saving.save(values, photo.choice),
    };
}
