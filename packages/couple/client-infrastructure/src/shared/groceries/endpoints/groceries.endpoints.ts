import { resolveRoute } from '@cocooning/client-infrastructure/shared/http';
import type { GroceryListKind } from '@cocooning/couple-shared-kernel/enums';
import { ApiRouterEnum } from '@cocooning/couple-shared-kernel/routers';

// live: the API stream of one list, relayed to the browser by the web app's route handler (decision 0078).
export type GroceriesEndpoints = {
    readonly summary: string;
    readonly list: (kind: GroceryListKind) => string;
    readonly live: (kind: GroceryListKind) => string;
    readonly missingProduct: (
        kind: GroceryListKind,
        productId: string,
    ) => string;
    readonly products: string;
    readonly product: (productId: string) => string;
    readonly aisles: string;
    readonly starterAisles: string;
    readonly aisleOrder: string;
    readonly aisle: (aisleId: string) => string;
};

export function resolveGroceriesEndpoints(
    apiBaseUrl: string,
): GroceriesEndpoints {
    const route = (path: string, params: Record<string, string> = {}) =>
        resolveRoute(apiBaseUrl, path, params);
    return {
        summary: route(ApiRouterEnum.GROCERY_LIST_SUMMARY),
        list: (kind) => route(ApiRouterEnum.GROCERY_LIST_GET, { kind }),
        live: (kind) => route(ApiRouterEnum.GROCERY_LIST_LIVE, { kind }),
        missingProduct: (kind, productId) =>
            route(ApiRouterEnum.GROCERY_MISSING_PRODUCT_MARK, {
                kind,
                productId,
            }),
        products: route(ApiRouterEnum.GROCERY_PRODUCT_CREATE),
        product: (productId) =>
            route(ApiRouterEnum.GROCERY_PRODUCT_EDIT, { productId }),
        aisles: route(ApiRouterEnum.GROCERY_AISLE_CREATE),
        starterAisles: route(ApiRouterEnum.GROCERY_AISLE_STARTER_CREATE),
        aisleOrder: route(ApiRouterEnum.GROCERY_AISLE_REORDER),
        aisle: (aisleId) =>
            route(ApiRouterEnum.GROCERY_AISLE_RENAME, { aisleId }),
    };
}
