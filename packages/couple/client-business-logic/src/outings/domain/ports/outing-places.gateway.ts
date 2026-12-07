import type {
    PlaceSearchQueryRequest,
    PlaceSuggestionListResponse,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// R9: the places found on OpenStreetMap for what the partner typed; Photon down answers OUTING_PLACE_SEARCH_UNAVAILABLE.
export abstract class OutingPlacesGateway {
    abstract search(
        request: PlaceSearchQueryRequest,
    ): Promise<Result<PlaceSuggestionListResponse, ApiError>>;
}
