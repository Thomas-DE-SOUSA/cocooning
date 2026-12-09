import { parseResponse } from '@cocooning/client-infrastructure/shared/http';
import {
    type GroceryAisleListResponse,
    GroceryAisleListResponseSchema,
    type GroceryAisleResponse,
    GroceryAisleResponseSchema,
    type GroceryListResponse,
    GroceryListResponseSchema,
    type GroceryListSummaryResponse,
    GroceryListSummaryResponseSchema,
    type GroceryProductResponse,
    GroceryProductResponseSchema,
} from '@cocooning/couple-contract/groceries';
import { ok } from '@cocooning/shared-kernel/utils';
import type { GroceryResponseParser } from './groceries-request';

// Each answer of the groceries routes, checked by its contract.
export const asGroceryListSummary: GroceryResponseParser<
    GroceryListSummaryResponse
> = (r, c) => parseResponse(r, GroceryListSummaryResponseSchema, c);
export const asGroceryList: GroceryResponseParser<GroceryListResponse> = (
    r,
    c,
) => parseResponse(r, GroceryListResponseSchema, c);
export const asGroceryProduct: GroceryResponseParser<GroceryProductResponse> = (
    r,
    c,
) => parseResponse(r, GroceryProductResponseSchema, c);
export const asGroceryAisle: GroceryResponseParser<GroceryAisleResponse> = (
    r,
    c,
) => parseResponse(r, GroceryAisleResponseSchema, c);
export const asGroceryAisleList: GroceryResponseParser<
    GroceryAisleListResponse
> = (r, c) => parseResponse(r, GroceryAisleListResponseSchema, c);

// A deletion and a mark answer 204 without a body.
export const asNothing: GroceryResponseParser<null> = (r) =>
    r.success ? ok(null) : r;
