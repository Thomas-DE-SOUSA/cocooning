import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { useTransition } from 'react';
import type { WishSheetGateway } from '../gateways/ports/wish-sheet.gateway';
import { toWishFormValues } from '../presenters/wish-form.presenter';
import { presentWishPhotoStep } from '../presenters/wish-photo-step.presenter';
import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
    type WishPhotoFailure,
    WishPhotoStepEnum,
    type WishSheetTarget,
    WishSheetModeEnum,
} from '../view-models/wish-sheet.view-model';

type Options = {
    readonly gateway: WishSheetGateway;
    readonly target: WishSheetTarget;
    readonly onSaved: (photoFailure: WishPhotoFailure | null) => void;
    readonly onFailed: (error: ApiError) => void;
};

// R2, R3, R5: the details first, then the photo of the saved wish; a refused photo leaves the wish saved without it.
export function useWishSave({ gateway, target, onSaved, onFailed }: Options) {
    const [isSaving, startTransition] = useTransition();
    const saveDetails = async (
        form: WishForm,
    ): Promise<Result<string, ApiError>> => {
        const values = toWishFormValues(form);
        if (target.mode === WishSheetModeEnum.CREATE) {
            const created = await gateway.create(values);
            return created.success ? ok(created.value.wishId) : created;
        }
        const edited = await gateway.edit(target.wishId, values);
        return edited.success ? ok(target.wishId) : edited;
    };
    const sendPhoto = (wishId: string, choice: WishPhotoChoice) => {
        const hadPhoto =
            target.mode === WishSheetModeEnum.EDIT && target.photoSrc !== null;
        const step = presentWishPhotoStep(hadPhoto, choice);
        if (choice.kind === WishPhotoChoiceEnum.FILE) {
            return { step, sent: gateway.uploadPhoto(wishId, choice.file) };
        }
        if (choice.kind === WishPhotoChoiceEnum.LINK) {
            return {
                step,
                sent: gateway.setPhotoFromLink(wishId, choice.imageUrl),
            };
        }
        if (step === WishPhotoStepEnum.REMOVE) {
            return { step, sent: gateway.removePhoto(wishId) };
        }
        return { step, sent: Promise.resolve(ok(null)) };
    };
    const save = (form: WishForm, choice: WishPhotoChoice) =>
        startTransition(async () => {
            const saved = await saveDetails(form);
            if (!saved.success) {
                onFailed(saved.error);
                return;
            }
            const { step, sent } = sendPhoto(saved.value, choice);
            const photo = await sent;
            onSaved(photo.success ? null : { step, error: photo.error });
        });
    return { isSaving, save };
}
