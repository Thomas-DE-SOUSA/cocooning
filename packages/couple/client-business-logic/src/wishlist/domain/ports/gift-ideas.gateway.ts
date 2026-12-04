import type {
    CreateGiftIdeaRequest,
    EditGiftIdeaRequest,
    GiftIdeaListResponse,
    GiftIdeaResponse,
    MarkGiftIdeaPurchasedRequest,
} from '@cocooning/couple-contract/wishlist';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// « Mes idées » (R13 to R16): the API answers only the author of an idea, the other partner never reads it.
export abstract class GiftIdeasGateway {
    abstract listMine(): Promise<Result<GiftIdeaListResponse, ApiError>>;
    abstract get(
        giftIdeaId: string,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract create(
        request: CreateGiftIdeaRequest,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract edit(
        giftIdeaId: string,
        request: EditGiftIdeaRequest,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract delete(giftIdeaId: string): Promise<Result<null, ApiError>>;
    abstract plan(
        giftIdeaId: string,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
    abstract unplan(giftIdeaId: string): Promise<Result<null, ApiError>>;
    abstract markPurchased(
        giftIdeaId: string,
        request: MarkGiftIdeaPurchasedRequest,
    ): Promise<Result<GiftIdeaResponse, ApiError>>;
}
