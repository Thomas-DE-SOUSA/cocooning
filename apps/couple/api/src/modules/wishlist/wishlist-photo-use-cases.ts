import {
    GetWishPhotoFileUseCase,
    PreviewWishLinkUseCase,
    RemoveWishPhotoUseCase,
    SetWishPhotoFromLinkUseCase,
    SetWishPhotoUseCase,
} from '@cocooning/couple-server-business-logic/wishlist';
import { wishlistUseCase } from './wishlist-use-case.factory';

// The photo of a wish and « Remplir » (R2, R3, decision 0061).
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
        SetWishPhotoFromLinkUseCase,
        (d) =>
            new SetWishPhotoFromLinkUseCase(
                d.repository,
                d.preconditions,
                d.linkReader,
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
    wishlistUseCase(
        PreviewWishLinkUseCase,
        (d) => new PreviewWishLinkUseCase(d.linkReader),
    ),
];
