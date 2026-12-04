import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishForm } from '@cocooning/couple-client-business-logic/wishlist';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { useTransition } from 'react';
import type { CardSheetGateway } from '../gateways/ports/card-sheet.gateway';
import { toWishFormValues } from '../presenters/wish-form.presenter';
import { presentWishPhotoStep } from '../presenters/wish-photo-step.presenter';
import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
    type WishPhotoFailure,
    WishPhotoStepEnum,
    type SheetTarget,
    WishSheetModeEnum,
} from '../view-models/wish-sheet.view-model';

type Options = {
    readonly gateway: CardSheetGateway;
    readonly target: SheetTarget;
    readonly onSaved: (photoFailure: WishPhotoFailure | null) => void;
    readonly onFailed: (error: ApiError) => void;
};

// R2, R3, R5, R14: the details first, then the photo of the saved wish or idea; a refused photo leaves it saved without.
export function useWishSave({ gateway, target, onSaved, onFailed }: Options) {
    const [isSaving, startTransition] = useTransition();
    const saveDetails = async (
        form: WishForm,
    ): Promise<Result<string, ApiError>> => {
        const values = toWishFormValues(form);
        if (target.mode === WishSheetModeEnum.CREATE) {
            return gateway.create(values);
        }
        const edited = await gateway.edit(target.cardId, values);
        return edited.success ? ok(target.cardId) : edited;
    };
    const sendPhoto = (cardId: string, choice: WishPhotoChoice) => {
        const hadPhoto =
            target.mode === WishSheetModeEnum.EDIT && target.photoSrc !== null;
        const step = presentWishPhotoStep(hadPhoto, choice);
        if (choice.kind === WishPhotoChoiceEnum.FILE) {
            return { step, sent: gateway.uploadPhoto(cardId, choice.file) };
        }
        if (choice.kind === WishPhotoChoiceEnum.LINK) {
            return {
                step,
                sent: gateway.setPhotoFromLink(cardId, choice.imageUrl),
            };
        }
        if (step === WishPhotoStepEnum.REMOVE) {
            return { step, sent: gateway.removePhoto(cardId) };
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
