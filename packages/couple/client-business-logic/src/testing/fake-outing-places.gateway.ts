import type {
    PlaceSearchQueryRequest,
    PlaceSuggestionListResponse,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { OutingPlacesGateway } from '../outings/domain/ports/outing-places.gateway';
import type { ApiError } from '../shared/api-error';
import { A_PLACE_SUGGESTION_LIST } from './outing-places-fixtures';

// The same places answer every search, or one refusal does (Photon down: OUTING_PLACE_SEARCH_UNAVAILABLE).
export class FakeOutingPlacesGateway extends OutingPlacesGateway {
    readonly calls: PlaceSearchQueryRequest[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override search(
        request: PlaceSearchQueryRequest,
    ): Promise<Result<PlaceSuggestionListResponse, ApiError>> {
        this.calls.push(request);
        return Promise.resolve(
            this.refusal === null
                ? ok(A_PLACE_SUGGESTION_LIST)
                : fail(this.refusal),
        );
    }
}
