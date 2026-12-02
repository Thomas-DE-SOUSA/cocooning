import type {
    MarkWishClaimPurchasedRequest,
    WishClaimListResponse,
    WishClaimResponse,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import { WishClaimsGateway } from '../wishlist/domain/ports/wish-claims.gateway';
import { A_WISH_CLAIM, A_WISH_CLAIM_LIST } from './wishlist-fixtures';

export type WishClaimsGatewayCall =
    | { readonly operation: 'listMine' }
    | { readonly operation: 'claim' | 'unclaim'; readonly wishId: string }
    | {
          readonly operation: 'markPurchased';
          readonly wishId: string;
          readonly request: MarkWishClaimPurchasedRequest;
      };

// « À offrir » and one claim, changed by the request, answer every call, or one refusal does.
export class FakeWishClaimsGateway extends WishClaimsGateway {
    readonly calls: WishClaimsGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override listMine(): Promise<Result<WishClaimListResponse, ApiError>> {
        return this.respond({ operation: 'listMine' }, A_WISH_CLAIM_LIST);
    }

    override claim(
        wishId: string,
    ): Promise<Result<WishClaimResponse, ApiError>> {
        return this.respond(
            { operation: 'claim', wishId },
            { ...A_WISH_CLAIM, wishId },
        );
    }

    override unclaim(wishId: string): Promise<Result<null, ApiError>> {
        return this.respond({ operation: 'unclaim', wishId }, null);
    }

    override markPurchased(
        wishId: string,
        request: MarkWishClaimPurchasedRequest,
    ): Promise<Result<WishClaimResponse, ApiError>> {
        return this.respond(
            { operation: 'markPurchased', wishId, request },
            { ...A_WISH_CLAIM, wishId, ...request },
        );
    }

    private respond<T>(
        call: WishClaimsGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
