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
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { GroceryCatalogGateway } from '../ports/grocery-catalog.gateway';
import { GROCERIES_UNREACHABLE } from './groceries-unreachable';

type Answer<T> = Promise<Result<T, GroceryRefusal>>;

export type GroceryCatalogActions = {
    readonly createProduct: (
        form: NewGroceryProductForm,
        kind: GroceryListKind,
    ) => Answer<GroceryProductResponse>;
    readonly editProduct: (
        productId: string,
        form: GroceryProductForm,
    ) => Answer<GroceryProductResponse>;
    readonly deleteProduct: (productId: string) => Answer<null>;
    readonly createAisle: (
        form: GroceryAisleForm,
    ) => Answer<GroceryAisleResponse>;
    readonly renameAisle: (
        aisleId: string,
        form: GroceryAisleForm,
    ) => Answer<GroceryAisleResponse>;
    readonly reorderAisles: (
        aisleIds: readonly string[],
    ) => Answer<GroceryAisleListResponse>;
    readonly deleteAisle: (aisleId: string) => Answer<null>;
};

const run = <T>(action: () => Answer<T>) =>
    runServerAction(action, GROCERIES_UNREACHABLE);

// Each action validates its input again (core-frontend.md rule 14).
export class ServerActionGroceryCatalogGateway extends GroceryCatalogGateway {
    constructor(private readonly actions: GroceryCatalogActions) {
        super();
    }

    override createProduct(form: NewGroceryProductForm, kind: GroceryListKind) {
        return run(() => this.actions.createProduct(form, kind));
    }

    override editProduct(productId: string, form: GroceryProductForm) {
        return run(() => this.actions.editProduct(productId, form));
    }

    override deleteProduct(productId: string) {
        return run(() => this.actions.deleteProduct(productId));
    }

    override createAisle(form: GroceryAisleForm) {
        return run(() => this.actions.createAisle(form));
    }

    override renameAisle(aisleId: string, form: GroceryAisleForm) {
        return run(() => this.actions.renameAisle(aisleId, form));
    }

    override reorderAisles(aisleIds: readonly string[]) {
        return run(() => this.actions.reorderAisles(aisleIds));
    }

    override deleteAisle(aisleId: string) {
        return run(() => this.actions.deleteAisle(aisleId));
    }
}
