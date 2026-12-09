import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { TestClient, TestResponse } from '../shared/app/test-client';
import { aisleOf, productOf } from './groceries-test-data';

const withKind = (route: string, kind: string): string =>
    route.replace(':kind', kind);

const withMissing = (kind: string, productId: string): string =>
    withKind(ApiRouterEnum.GROCERY_MISSING_PRODUCT_MARK, kind).replace(
        ':productId',
        productId,
    );

export type ProductBody = {
    readonly name: string;
    readonly aisleId: string;
    readonly missingIn: string | null;
};

// One method per groceries route, sent as a partner signed in at the clock of the test app.
export abstract class GroceriesRequests {
    abstract as(userId: string): TestClient;

    summary(userId: string): Promise<TestResponse> {
        return this.as(userId).get(ApiRouterEnum.GROCERY_LIST_SUMMARY);
    }

    list(userId: string, kind: string): Promise<TestResponse> {
        return this.as(userId).get(
            withKind(ApiRouterEnum.GROCERY_LIST_GET, kind),
        );
    }

    mark(
        userId: string,
        kind: string,
        productId: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(withMissing(kind, productId), {});
    }

    unmark(
        userId: string,
        kind: string,
        productId: string,
    ): Promise<TestResponse> {
        return this.as(userId).delete(withMissing(kind, productId));
    }

    createProduct(userId: string, body: ProductBody): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.GROCERY_PRODUCT_CREATE, body);
    }

    async productId(userId: string, body: ProductBody): Promise<string> {
        return productOf(await this.createProduct(userId, body)).productId;
    }

    editProduct(
        userId: string,
        productId: string,
        body: Omit<ProductBody, 'missingIn'>,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            ApiRouterEnum.GROCERY_PRODUCT_EDIT.replace(':productId', productId),
            body,
        );
    }

    deleteProduct(userId: string, productId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            ApiRouterEnum.GROCERY_PRODUCT_DELETE.replace(
                ':productId',
                productId,
            ),
        );
    }

    createAisle(userId: string, name: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.GROCERY_AISLE_CREATE, {
            name,
        });
    }

    async aisleId(userId: string, name: string): Promise<string> {
        return aisleOf(await this.createAisle(userId, name)).aisleId;
    }

    renameAisle(
        userId: string,
        aisleId: string,
        name: string,
    ): Promise<TestResponse> {
        return this.as(userId).put(
            ApiRouterEnum.GROCERY_AISLE_RENAME.replace(':aisleId', aisleId),
            { name },
        );
    }

    reorderAisles(userId: string, aisleIds: string[]): Promise<TestResponse> {
        return this.as(userId).put(ApiRouterEnum.GROCERY_AISLE_REORDER, {
            aisleIds,
        });
    }

    deleteAisle(userId: string, aisleId: string): Promise<TestResponse> {
        return this.as(userId).delete(
            ApiRouterEnum.GROCERY_AISLE_DELETE.replace(':aisleId', aisleId),
        );
    }

    createStarterAisles(userId: string): Promise<TestResponse> {
        return this.as(userId).post(ApiRouterEnum.GROCERY_AISLE_STARTER_CREATE);
    }
}
