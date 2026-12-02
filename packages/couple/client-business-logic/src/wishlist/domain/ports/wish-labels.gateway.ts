import type {
    CreateWishLabelRequest,
    EditWishLabelRequest,
    WishLabelListResponse,
    WishLabelResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// The wish labels of the couple (R6); every call acts for the signed-in partner, the API finds the couple (decision 0041).
export abstract class WishLabelsGateway {
    abstract list(): Promise<Result<WishLabelListResponse, ApiError>>;
    abstract create(
        request: CreateWishLabelRequest,
    ): Promise<Result<WishLabelResponse, ApiError>>;
    abstract edit(
        wishLabelId: string,
        request: EditWishLabelRequest,
    ): Promise<Result<WishLabelResponse, ApiError>>;
    abstract delete(wishLabelId: string): Promise<Result<null, ApiError>>;
}
