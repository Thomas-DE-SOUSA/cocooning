'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { outingsModule } from '../services/outings-module.factory';
import { searchPlaces } from '../services/place-search.service';

// R9: the places found on OpenStreetMap for the search of the Dates tab.
export async function outingsPlaceSearchAction(
    query: string,
): Promise<Result<PlaceSuggestionListResponse, ApiError>> {
    return searchPlaces(query, outingsModule().searchPlaces);
}
