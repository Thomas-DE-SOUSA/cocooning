import type {
    CreateGroceryProductRequest,
    EditGroceryProductRequest,
    GroceryProductResponse,
} from '@cocooning/couple-contract/groceries';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../groceries/domain/models/grocery-refusal';
import { GroceryProductsGateway } from '../groceries/domain/ports/grocery-products.gateway';
import { A_GROCERY_PRODUCT } from './groceries-fixtures';

export type GroceryProductsGatewayCall =
    | {
          readonly operation: 'create';
          readonly request: CreateGroceryProductRequest;
      }
    | {
          readonly operation: 'edit';
          readonly productId: string;
          readonly request: EditGroceryProductRequest;
      }
    | { readonly operation: 'delete'; readonly productId: string };

// One product, changed by the request, answers every call, or one refusal does.
export class FakeGroceryProductsGateway extends GroceryProductsGateway {
    readonly calls: GroceryProductsGatewayCall[] = [];
    private refusal: GroceryRefusal | null = null;

    givenRefusal(refusal: GroceryRefusal): void {
        this.refusal = refusal;
    }

    override create(
        request: CreateGroceryProductRequest,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
        const { name, aisleId } = request;
        return this.respond(
            { operation: 'create', request },
            { ...A_GROCERY_PRODUCT, name, aisleId },
        );
    }

    override edit(
        productId: string,
        request: EditGroceryProductRequest,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>> {
        return this.respond(
            { operation: 'edit', productId, request },
            { ...A_GROCERY_PRODUCT, productId, ...request },
        );
    }

    override delete(productId: string): Promise<Result<null, GroceryRefusal>> {
        return this.respond({ operation: 'delete', productId }, null);
    }

    private respond<T>(
        call: GroceryProductsGatewayCall,
        value: T,
    ): Promise<Result<T, GroceryRefusal>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
