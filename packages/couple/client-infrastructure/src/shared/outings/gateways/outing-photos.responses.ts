import { parseResponse } from '@cocooning/client-infrastructure/shared/http';
import {
    type OutingLinkPreviewResponse,
    OutingLinkPreviewResponseSchema,
    type PlaceSuggestionListResponse,
    PlaceSuggestionListResponseSchema,
} from '@cocooning/couple-contract/outings';
import type { ResponseParser } from './outings-request';

// The answers of « Remplir » and of the place search, checked by their contract.
export const asOutingLinkPreview: ResponseParser<OutingLinkPreviewResponse> = (
    r,
    c,
) => parseResponse(r, OutingLinkPreviewResponseSchema, c);
export const asPlaceSuggestionList: ResponseParser<
    PlaceSuggestionListResponse
> = (r, c) => parseResponse(r, PlaceSuggestionListResponseSchema, c);
