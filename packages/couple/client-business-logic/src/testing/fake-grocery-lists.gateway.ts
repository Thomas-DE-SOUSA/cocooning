import type {
    GroceryListResponse,
    GroceryListSummaryResponse,
} from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../groceries/domain/models/grocery-refusal';
import { GroceryListsGateway } from '../groceries/domain/ports/grocery-lists.gateway';
import {
    A_GROCERY_LIST_SUMMARY,
    A_PARTNER_GROCERY_LIST,
} from './groceries-fixtures';

export type GroceryListsGatewayCall =
    | { readonly operation: 'summary' }
    | { readonly operation: 'get'; readonly kind: GroceryListKind }
    | {
          readonly operation: 'markMissing' | 'unmarkMissing';
          readonly kind: GroceryListKind;
          readonly productId: string;
      };

// The summary and « Chez mon âme sœur » (with the asked kind) answer every call, or one refusal does.
export class FakeGroceryListsGateway extends GroceryListsGateway {
    readonly calls: GroceryListsGatewayCall[] = [];
    private refusal: GroceryRefusal | null = null;

    givenRefusal(refusal: GroceryRefusal): void {
        this.refusal = refusal;
    }

    override summary(): Promise<
        Result<GroceryListSummaryResponse, GroceryRefusal>
    > {
        return this.respond({ operation: 'summary' }, A_GROCERY_LIST_SUMMARY);
    }

    override get(
        kind: GroceryListKind,
    ): Promise<Result<GroceryListResponse, GroceryRefusal>> {
        return this.respond(
            { operation: 'get', kind },
            { ...A_PARTNER_GROCERY_LIST, kind },
        );
    }

    override markMissing(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>> {
        return this.respond(
            { operation: 'markMissing', kind, productId },
            null,
        );
    }

    override unmarkMissing(
        kind: GroceryListKind,
        productId: string,
    ): Promise<Result<null, GroceryRefusal>> {
        return this.respond(
            { operation: 'unmarkMissing', kind, productId },
            null,
        );
    }

    private respond<T>(
        call: GroceryListsGatewayCall,
        value: T,
    ): Promise<Result<T, GroceryRefusal>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
