import type { RouteGroup } from '../route-group';

// Decisions 0077 and 0079. Under the Lists tab: a grocery list by its kind (HOME, MINE), its aisles page, and the route
// handler of the PWA that relays its live stream from the API.
export const GroceriesRouteEnum = {
    GROCERY_LIST: '/lists/groceries/:kind',
    GROCERY_AISLES: '/lists/groceries/:kind/aisles',
    GROCERY_LIVE_RELAY: '/api/grocery-lists/:kind/live',
} as const satisfies RouteGroup;
