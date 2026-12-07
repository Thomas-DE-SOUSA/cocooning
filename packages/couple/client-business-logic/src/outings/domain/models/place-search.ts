import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { OUTING_PLACE_QUERY_MIN_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import type { ApiError } from '../../../shared/api-error';

// R9: a search long enough to ask OpenStreetMap; a shorter one only searches our dates.
export const isPlaceSearchQuery = (query: string): boolean =>
    query.trim().length >= OUTING_PLACE_QUERY_MIN_LENGTH;

// R9: Photon down or too slow (503); the screen then offers « Remplir à la main » instead of an error.
export const isPlaceSearchUnavailable = (error: ApiError): boolean =>
    error.backendCode ===
    OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE;
