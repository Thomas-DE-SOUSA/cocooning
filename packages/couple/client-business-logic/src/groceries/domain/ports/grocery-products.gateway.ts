import type {
    CreateGroceryProductRequest,
    EditGroceryProductRequest,
    GroceryProductResponse,
} from '@cocooning/couple-contract/groceries';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { GroceryRefusal } from '../models/grocery-refusal';

// The products of the couple, common to the three lists (R5 to R7).
export abstract class GroceryProductsGateway {
    abstract create(
        request: CreateGroceryProductRequest,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>>;
    abstract edit(
        productId: string,
        request: EditGroceryProductRequest,
    ): Promise<Result<GroceryProductResponse, GroceryRefusal>>;
    abstract delete(productId: string): Promise<Result<null, GroceryRefusal>>;
}
