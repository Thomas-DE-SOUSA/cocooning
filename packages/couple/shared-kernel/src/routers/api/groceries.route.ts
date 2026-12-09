import type { RouteGroup } from '../route-group';

// Decision 0078. The two counts of the tab, one list by its kind, its live signal and its missing products; then the
// products and the aisles of the couple, told apart by the HTTP verb, the order of the aisles and the starter set.
export const GroceriesRouteEnum = {
    GROCERY_LIST_SUMMARY: '/grocery-lists',
    GROCERY_LIST_GET: '/grocery-lists/:kind',
    GROCERY_LIST_LIVE: '/grocery-lists/:kind/live',
    GROCERY_MISSING_PRODUCT_MARK: '/grocery-lists/:kind/missing/:productId',
    GROCERY_MISSING_PRODUCT_UNMARK: '/grocery-lists/:kind/missing/:productId',
    GROCERY_PRODUCT_CREATE: '/grocery-products',
    GROCERY_PRODUCT_EDIT: '/grocery-products/:productId',
    GROCERY_PRODUCT_DELETE: '/grocery-products/:productId',
    GROCERY_AISLE_CREATE: '/grocery-aisles',
    GROCERY_AISLE_STARTER_CREATE: '/grocery-aisles/starter',
    GROCERY_AISLE_REORDER: '/grocery-aisles/order',
    GROCERY_AISLE_RENAME: '/grocery-aisles/:aisleId',
    GROCERY_AISLE_DELETE: '/grocery-aisles/:aisleId',
} as const satisfies RouteGroup;
