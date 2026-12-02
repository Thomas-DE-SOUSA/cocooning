import {
    GetWishPhotoFileUseCase,
    RemoveWishPhotoUseCase,
    SetWishPhotoUseCase,
} from '@cocooning/couple-server-business-logic/wishlist';
import { wishlistUseCase } from './wishlist-use-case.factory';

// The photo of a wish (R2, decision 0061).
export const PHOTO_USE_CASES = [
    wishlistUseCase(
        SetWishPhotoUseCase,
        (d) =>
            new SetWishPhotoUseCase(
                d.repository,
                d.preconditions,
                d.photoFiles,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        RemoveWishPhotoUseCase,
        (d) =>
            new RemoveWishPhotoUseCase(
                d.repository,
                d.preconditions,
                d.photoFiles,
                d.clock,
                d.publishing,
            ),
    ),
    wishlistUseCase(
        GetWishPhotoFileUseCase,
        (d) => new GetWishPhotoFileUseCase(d.preconditions, d.photoFiles),
    ),
];
