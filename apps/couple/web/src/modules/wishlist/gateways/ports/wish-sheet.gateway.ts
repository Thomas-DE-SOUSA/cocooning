import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    WishFormInput,
    WishLabelForm,
} from '@cocooning/couple-client-business-logic/wishlist';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { WishLabelItem } from '../../view-models/wish-label.view-model';
import type { CreatedWish } from '../../view-models/wish-sheet.view-model';

type CommandResult = Promise<Result<null, ApiError>>;

// The writes of the wish sheet (R2, R3, R5, R6): the details first, then the photo; a new label from the sheet.
export abstract class WishSheetGateway {
    abstract create(
        form: WishFormInput,
    ): Promise<Result<CreatedWish, ApiError>>;
    abstract edit(wishId: string, form: WishFormInput): CommandResult;
    abstract uploadPhoto(wishId: string, photo: File): CommandResult;
    abstract setPhotoFromLink(wishId: string, imageUrl: string): CommandResult;
    abstract removePhoto(wishId: string): CommandResult;
    abstract previewLink(
        url: string,
    ): Promise<Result<WishLinkPreviewResponse, ApiError>>;
    abstract createLabel(
        form: WishLabelForm,
    ): Promise<Result<WishLabelItem, ApiError>>;
}
