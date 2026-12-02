import type {
    CreateWishLabelRequest,
    EditWishLabelRequest,
    WishLabelListResponse,
    WishLabelResponse,
} from '@cocooning/couple-contract/wishlist';
import { LabelColorEnum } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import { WishLabelsGateway } from '../wishlist/domain/ports/wish-labels.gateway';

export type WishLabelsGatewayCall =
    | { readonly operation: 'list' }
    | { readonly operation: 'create'; readonly request: CreateWishLabelRequest }
    | {
          readonly operation: 'edit';
          readonly wishLabelId: string;
          readonly request: EditWishLabelRequest;
      }
    | { readonly operation: 'delete'; readonly wishLabelId: string };

export const A_WISH_LABEL: WishLabelResponse = {
    wishLabelId: '01936b2e-7c4a-7000-8000-0000000000c1',
    name: 'Vêtements',
    color: LabelColorEnum.SAGE,
    updatedAt: '2026-12-02T08:00:00.000Z',
};

export const A_WISH_LABEL_LIST: WishLabelListResponse = {
    items: [
        A_WISH_LABEL,
        {
            wishLabelId: '01936b2e-7c4a-7000-8000-0000000000c2',
            name: 'Déco',
            color: LabelColorEnum.ROSE,
            updatedAt: '2026-12-02T08:05:00.000Z',
        },
    ],
};

// The list and one label, changed by the request, answer every call, or one refusal does.
export class FakeWishLabelsGateway extends WishLabelsGateway {
    readonly calls: WishLabelsGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override list(): Promise<Result<WishLabelListResponse, ApiError>> {
        return this.respond({ operation: 'list' }, A_WISH_LABEL_LIST);
    }

    override create(
        request: CreateWishLabelRequest,
    ): Promise<Result<WishLabelResponse, ApiError>> {
        return this.respond(
            { operation: 'create', request },
            { ...A_WISH_LABEL, ...request },
        );
    }

    override edit(
        wishLabelId: string,
        request: EditWishLabelRequest,
    ): Promise<Result<WishLabelResponse, ApiError>> {
        return this.respond(
            { operation: 'edit', wishLabelId, request },
            { ...A_WISH_LABEL, wishLabelId, ...request },
        );
    }

    override delete(wishLabelId: string): Promise<Result<null, ApiError>> {
        return this.respond({ operation: 'delete', wishLabelId }, null);
    }

    private respond<T>(
        call: WishLabelsGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
