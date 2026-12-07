import { parseResponse } from '@cocooning/client-infrastructure/shared/http';
import {
    type OutingLabelListResponse,
    OutingLabelListResponseSchema,
    type OutingLabelResponse,
    OutingLabelResponseSchema,
    type OutingListResponse,
    OutingListResponseSchema,
    type OutingResponse,
    OutingResponseSchema,
} from '@cocooning/couple-contract/outings';
import { ok } from '@cocooning/shared-kernel/utils';
import type { ResponseParser } from './outings-request';

// Each answer of the outings routes, checked by its contract.
export const asOuting: ResponseParser<OutingResponse> = (r, c) =>
    parseResponse(r, OutingResponseSchema, c);
export const asOutingList: ResponseParser<OutingListResponse> = (r, c) =>
    parseResponse(r, OutingListResponseSchema, c);
export const asOutingLabel: ResponseParser<OutingLabelResponse> = (r, c) =>
    parseResponse(r, OutingLabelResponseSchema, c);
export const asOutingLabelList: ResponseParser<OutingLabelListResponse> = (
    r,
    c,
) => parseResponse(r, OutingLabelListResponseSchema, c);

// A deletion answers 204 without a body.
export const asNothing: ResponseParser<null> = (r) =>
    r.success ? ok(null) : r;
