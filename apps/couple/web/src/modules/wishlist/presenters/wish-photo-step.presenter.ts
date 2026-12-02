import {
    type WishPhotoChoice,
    WishPhotoChoiceEnum,
    type WishPhotoStep,
    WishPhotoStepEnum,
} from '../view-models/wish-sheet.view-model';

// R2, R3: what the sheet does with the photo once the details are saved; a photo removed in the sheet is removed then.
export function presentWishPhotoStep(
    hadPhoto: boolean,
    choice: WishPhotoChoice,
): WishPhotoStep {
    if (choice.kind === WishPhotoChoiceEnum.FILE)
        return WishPhotoStepEnum.UPLOAD;
    if (choice.kind === WishPhotoChoiceEnum.LINK)
        return WishPhotoStepEnum.FROM_LINK;
    if (choice.kind === WishPhotoChoiceEnum.NONE && hadPhoto) {
        return WishPhotoStepEnum.REMOVE;
    }
    return WishPhotoStepEnum.KEEP;
}
