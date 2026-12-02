import type {
    CreateWishRequest,
    EditWishRequest,
    WishListResponse,
    WishResponse,
} from '@cocooning/couple-contract/wishlist';
import { WishStatusEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import { WishesGateway } from '../wishlist/domain/ports/wishes.gateway';
import { A_PARTNER_WISH_LIST, A_WISH, A_WISH_LIST } from './wishlist-fixtures';

export type WishesGatewayCall =
    | { readonly operation: 'listMine' | 'listPartner' }
    | { readonly operation: 'create'; readonly request: CreateWishRequest }
    | {
          readonly operation: 'edit';
          readonly wishId: string;
          readonly request: EditWishRequest;
      }
    | {
          readonly operation: 'get' | 'delete' | 'setAside' | 'restore';
          readonly wishId: string;
      };

// The lists and one wish, changed by the request, answer every call, or one refusal does.
export class FakeWishesGateway extends WishesGateway {
    readonly calls: WishesGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override listMine(): Promise<Result<WishListResponse, ApiError>> {
        return this.respond({ operation: 'listMine' }, A_WISH_LIST);
    }

    override listPartner(): Promise<Result<WishListResponse, ApiError>> {
        return this.respond({ operation: 'listPartner' }, A_PARTNER_WISH_LIST);
    }

    override get(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.respond(
            { operation: 'get', wishId },
            { ...A_WISH, wishId },
        );
    }

    override create(
        request: CreateWishRequest,
    ): Promise<Result<WishResponse, ApiError>> {
        return this.respond(
            { operation: 'create', request },
            { ...A_WISH, ...request },
        );
    }

    override edit(
        wishId: string,
        request: EditWishRequest,
    ): Promise<Result<WishResponse, ApiError>> {
        return this.respond(
            { operation: 'edit', wishId, request },
            { ...A_WISH, wishId, ...request },
        );
    }

    override delete(wishId: string): Promise<Result<null, ApiError>> {
        return this.respond({ operation: 'delete', wishId }, null);
    }

    override setAside(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.respond(
            { operation: 'setAside', wishId },
            { ...A_WISH, wishId, status: WishStatusEnum.SET_ASIDE },
        );
    }

    override restore(wishId: string): Promise<Result<WishResponse, ApiError>> {
        return this.respond(
            { operation: 'restore', wishId },
            { ...A_WISH, wishId, status: WishStatusEnum.AVAILABLE },
        );
    }

    private respond<T>(
        call: WishesGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
