import type { PlaceSuggestionListResponse } from '@cocooning/couple-contract/outings';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import { isPlaceSearchQuery } from '../../domain/models/place-search';
import type { OutingPlacesGateway } from '../../domain/ports/outing-places.gateway';

const NO_PLACE: PlaceSuggestionListResponse = { items: [] };

// R9: the places found for what the partner typed; under OUTING_PLACE_QUERY_MIN_LENGTH signs, none, without a call.
// Photon down comes back as the API's refusal (isPlaceSearchUnavailable).
export class SearchPlacesUseCase {
    constructor(private readonly outingPlacesGateway: OutingPlacesGateway) {}

    execute(
        query: string,
    ): Promise<Result<PlaceSuggestionListResponse, ApiError>> {
        if (!isPlaceSearchQuery(query)) return Promise.resolve(ok(NO_PLACE));
        return this.outingPlacesGateway.search({ query: query.trim() });
    }
}
