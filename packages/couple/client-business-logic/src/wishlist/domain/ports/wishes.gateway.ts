import type {
    CreateWishRequest,
    EditWishRequest,
    WishListResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// The wishes of the couple (R1, R5, R9, R11); every call acts for the signed-in partner, the API finds the couple (decision 0041).
export abstract class WishesGateway {
    abstract listMine(): Promise<Result<WishListResponse, ApiError>>;
    abstract listPartner(): Promise<Result<WishListResponse, ApiError>>;
    abstract get(wishId: string): Promise<Result<WishResponse, ApiError>>;
    abstract create(
        request: CreateWishRequest,
    ): Promise<Result<WishResponse, ApiError>>;
    abstract edit(
        wishId: string,
        request: EditWishRequest,
    ): Promise<Result<WishResponse, ApiError>>;
    abstract delete(wishId: string): Promise<Result<null, ApiError>>;
    abstract setAside(wishId: string): Promise<Result<WishResponse, ApiError>>;
    abstract restore(wishId: string): Promise<Result<WishResponse, ApiError>>;
}
