import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { WishFormInput } from '@cocooning/couple-client-business-logic/wishlist';
import type { WishLinkPreviewResponse } from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';

type CommandResult = Promise<Result<null, ApiError>>;

// The writes of the sheet of a wish or a gift idea (R2, R3, R5, R14, R16): the details first, then the photo; cardId is
// the id of the wish or the idea. An idea has no label: its server action drops labelId.
export abstract class CardSheetGateway {
    // The id of the new wish or idea, for its photo.
    abstract create(form: WishFormInput): Promise<Result<string, ApiError>>;
    abstract edit(cardId: string, form: WishFormInput): CommandResult;
    abstract uploadPhoto(cardId: string, photo: File): CommandResult;
    abstract setPhotoFromLink(cardId: string, imageUrl: string): CommandResult;
    abstract removePhoto(cardId: string): CommandResult;
    abstract previewLink(
        url: string,
    ): Promise<Result<WishLinkPreviewResponse, ApiError>>;
}
