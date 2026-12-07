import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';

// R9: the places found on OpenStreetMap for what the partner typed.
export abstract class PlaceSearchGateway {
    abstract search(
        query: string,
    ): Promise<Result<PlaceSuggestionListResponse, ApiError>>;
}
