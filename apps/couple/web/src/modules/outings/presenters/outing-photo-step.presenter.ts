import {
    type OutingPhotoChoice,
    OutingPhotoChoiceEnum,
    type OutingPhotoStep,
    OutingPhotoStepEnum,
} from '../view-models/outing-sheet.view-model';

// R3, R6: what the sheet does with the photo once the details are saved; a photo removed in the sheet is removed then.
export function presentOutingPhotoStep(
    hadPhoto: boolean,
    choice: OutingPhotoChoice,
): OutingPhotoStep {
    if (choice.kind === OutingPhotoChoiceEnum.FILE) {
        return OutingPhotoStepEnum.UPLOAD;
    }
    if (choice.kind === OutingPhotoChoiceEnum.LINK) {
        return OutingPhotoStepEnum.FROM_LINK;
    }
    if (choice.kind === OutingPhotoChoiceEnum.NONE && hadPhoto) {
        return OutingPhotoStepEnum.REMOVE;
    }
    return OutingPhotoStepEnum.KEEP;
}
