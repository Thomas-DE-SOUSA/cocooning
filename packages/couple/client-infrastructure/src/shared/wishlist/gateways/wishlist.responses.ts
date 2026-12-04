import { parseResponse } from '@cocooning/client-infrastructure/shared/http';
import {
    type GiftIdeaListResponse,
    GiftIdeaListResponseSchema,
    type GiftIdeaResponse,
    GiftIdeaResponseSchema,
    type WishClaimListResponse,
    WishClaimListResponseSchema,
    type WishClaimResponse,
    WishClaimResponseSchema,
    type WishLabelListResponse,
    WishLabelListResponseSchema,
    type WishLabelResponse,
    WishLabelResponseSchema,
    type WishLinkPreviewResponse,
    WishLinkPreviewResponseSchema,
    type WishListResponse,
    WishListResponseSchema,
    type WishResponse,
    WishResponseSchema,
} from '@cocooning/couple-contract/wishlist';
import { ok } from '@cocooning/shared-kernel/utils';
import type { ResponseParser } from './wishlist-request';

// Each answer of the wishlist routes, checked by its contract.
export const asWish: ResponseParser<WishResponse> = (r, c) =>
    parseResponse(r, WishResponseSchema, c);
export const asWishList: ResponseParser<WishListResponse> = (r, c) =>
    parseResponse(r, WishListResponseSchema, c);
export const asWishClaim: ResponseParser<WishClaimResponse> = (r, c) =>
    parseResponse(r, WishClaimResponseSchema, c);
export const asWishClaimList: ResponseParser<WishClaimListResponse> = (r, c) =>
    parseResponse(r, WishClaimListResponseSchema, c);
export const asWishLabel: ResponseParser<WishLabelResponse> = (r, c) =>
    parseResponse(r, WishLabelResponseSchema, c);
export const asWishLabelList: ResponseParser<WishLabelListResponse> = (r, c) =>
    parseResponse(r, WishLabelListResponseSchema, c);
export const asWishLinkPreview: ResponseParser<WishLinkPreviewResponse> = (
    r,
    c,
) => parseResponse(r, WishLinkPreviewResponseSchema, c);
export const asGiftIdea: ResponseParser<GiftIdeaResponse> = (r, c) =>
    parseResponse(r, GiftIdeaResponseSchema, c);
export const asGiftIdeaList: ResponseParser<GiftIdeaListResponse> = (r, c) =>
    parseResponse(r, GiftIdeaListResponseSchema, c);

// A deletion answers 204 without a body.
export const asNothing: ResponseParser<null> = (r) =>
    r.success ? ok(null) : r;
