import type {
    GroceryAisleForm,
    GroceryProductForm,
    GroceryRefusal,
    NewGroceryProductForm,
} from '@cocooning/couple-client-business-logic/groceries';
import type {
    GroceryAisleListResponse,
    GroceryAisleResponse,
    GroceryProductResponse,
} from '@cocooning/couple-contract/groceries';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

type Answer<T> = Promise<Result<T, GroceryRefusal>>;

// The products and aisles of the couple, common to the three lists (R5 to R8).
export abstract class GroceryCatalogGateway {
    abstract createProduct(
        form: NewGroceryProductForm,
        kind: GroceryListKind,
    ): Answer<GroceryProductResponse>;
    abstract editProduct(
        productId: string,
        form: GroceryProductForm,
    ): Answer<GroceryProductResponse>;
    abstract deleteProduct(productId: string): Answer<null>;
    abstract createAisle(form: GroceryAisleForm): Answer<GroceryAisleResponse>;
    abstract renameAisle(
        aisleId: string,
        form: GroceryAisleForm,
    ): Answer<GroceryAisleResponse>;
    abstract reorderAisles(
        aisleIds: readonly string[],
    ): Answer<GroceryAisleListResponse>;
    abstract deleteAisle(aisleId: string): Answer<null>;
}
