import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import type { OutingSheetGateway } from '../gateways/ports/outing-sheet.gateway';
import { presentOutingPhotoStep } from '../presenters/outing-photo-step.presenter';
import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
    type OutingPhotoStep,
    OutingPhotoStepEnum,
} from '../view-models/outing-sheet.view-model';

type SentPhoto = {
    readonly step: OutingPhotoStep;
    readonly sent: Result<null, ApiError>;
};

// R3, R6: the photo of the saved date, picked on the phone, found by « Remplir », taken off, or kept as it is.
export async function sendOutingPhoto(
    gateway: OutingSheetGateway,
    outingId: string,
    hadPhoto: boolean,
    choice: OutingPhotoChoice,
): Promise<SentPhoto> {
    const step = presentOutingPhotoStep(hadPhoto, choice);
    if (choice.kind === OutingPhotoChoiceEnum.FILE) {
        return { step, sent: await gateway.uploadPhoto(outingId, choice.file) };
    }
    if (choice.kind === OutingPhotoChoiceEnum.LINK) {
        return {
            step,
            sent: await gateway.setPhotoFromLink(outingId, choice.imageUrl),
        };
    }
    if (step === OutingPhotoStepEnum.REMOVE) {
        return { step, sent: await gateway.removePhoto(outingId) };
    }
    return { step, sent: ok(null) };
}
