import type {
    CreateGiftIdeaRequest,
    EditGiftIdeaRequest,
    GiftIdeaListResponse,
    GiftIdeaResponse,
    MarkGiftIdeaPurchasedRequest,
} from '@cocooning/couple-contract/wishlist';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../shared/api-error';
import { GiftIdeasGateway } from '../wishlist/domain/ports/gift-ideas.gateway';
import { A_GIFT_IDEA, A_GIFT_IDEA_LIST } from './gift-ideas-fixtures';

export type GiftIdeasGatewayCall =
    | { readonly operation: 'listMine' }
    | { readonly operation: 'create'; readonly request: CreateGiftIdeaRequest }
    | {
          readonly operation: 'edit';
          readonly giftIdeaId: string;
          readonly request: EditGiftIdeaRequest;
      }
    | {
          readonly operation: 'markPurchased';
          readonly giftIdeaId: string;
          readonly request: MarkGiftIdeaPurchasedRequest;
      }
    | {
          readonly operation: 'get' | 'delete' | 'plan' | 'unplan';
          readonly giftIdeaId: string;
      };

// « Mes idées » and one idea, changed by the request, answer every call, or one refusal does.
export class FakeGiftIdeasGateway extends GiftIdeasGateway {
    readonly calls: GiftIdeasGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override listMine() {
        return this.respond<GiftIdeaListResponse>(
            { operation: 'listMine' },
            A_GIFT_IDEA_LIST,
        );
    }

    override get(giftIdeaId: string) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'get', giftIdeaId },
            { ...A_GIFT_IDEA, giftIdeaId },
        );
    }

    override create(request: CreateGiftIdeaRequest) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'create', request },
            { ...A_GIFT_IDEA, ...request },
        );
    }

    override edit(giftIdeaId: string, request: EditGiftIdeaRequest) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'edit', giftIdeaId, request },
            { ...A_GIFT_IDEA, giftIdeaId, ...request },
        );
    }

    override delete(giftIdeaId: string) {
        return this.respond<null>({ operation: 'delete', giftIdeaId }, null);
    }

    override plan(giftIdeaId: string) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'plan', giftIdeaId },
            { ...A_GIFT_IDEA, giftIdeaId, planned: true },
        );
    }

    override unplan(giftIdeaId: string) {
        return this.respond<null>({ operation: 'unplan', giftIdeaId }, null);
    }

    override markPurchased(
        giftIdeaId: string,
        request: MarkGiftIdeaPurchasedRequest,
    ) {
        return this.respond<GiftIdeaResponse>(
            { operation: 'markPurchased', giftIdeaId, request },
            { ...A_GIFT_IDEA, giftIdeaId, planned: true, ...request },
        );
    }

    private respond<T>(
        call: GiftIdeasGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
