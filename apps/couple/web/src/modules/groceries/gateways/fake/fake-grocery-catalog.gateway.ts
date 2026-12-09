import type {
    GroceryAisleForm,
    GroceryProductForm,
    GroceryRefusal,
    NewGroceryProductForm,
} from '@cocooning/couple-client-business-logic/groceries';
import {
    A_FRESH_GROCERY_AISLE,
    A_GROCERY_AISLE_LIST,
    A_GROCERY_PRODUCT,
} from '@cocooning/couple-client-business-logic/testing';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { GroceryCatalogGateway } from '../ports/grocery-catalog.gateway';

export type GroceryCatalogCall = {
    readonly operation: string;
    readonly args: readonly unknown[];
};

// Every command succeeds with a fixture, or the next one fails with the refusal given.
export class FakeGroceryCatalogGateway extends GroceryCatalogGateway {
    readonly calls: GroceryCatalogCall[] = [];
    private refusal: GroceryRefusal | null = null;

    givenRefusal(refusal: GroceryRefusal): void {
        this.refusal = refusal;
    }

    override createProduct(form: NewGroceryProductForm, kind: GroceryListKind) {
        return this.answer('createProduct', [form, kind], A_GROCERY_PRODUCT);
    }

    override editProduct(productId: string, form: GroceryProductForm) {
        return this.answer('editProduct', [productId, form], A_GROCERY_PRODUCT);
    }

    override deleteProduct(productId: string) {
        return this.answer('deleteProduct', [productId], null);
    }

    override createAisle(form: GroceryAisleForm) {
        return this.answer('createAisle', [form], A_FRESH_GROCERY_AISLE);
    }

    override renameAisle(aisleId: string, form: GroceryAisleForm) {
        return this.answer(
            'renameAisle',
            [aisleId, form],
            A_FRESH_GROCERY_AISLE,
        );
    }

    override reorderAisles(aisleIds: readonly string[]) {
        return this.answer('reorderAisles', [aisleIds], A_GROCERY_AISLE_LIST);
    }

    override deleteAisle(aisleId: string) {
        return this.answer('deleteAisle', [aisleId], null);
    }

    private answer<T>(
        operation: string,
        args: readonly unknown[],
        value: T,
    ): Promise<Result<T, GroceryRefusal>> {
        this.calls.push({ operation, args });
        const refusal = this.refusal;
        this.refusal = null;
        return Promise.resolve(refusal === null ? ok(value) : fail(refusal));
    }
}
