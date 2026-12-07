import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type {
    PlaceSuggestionListResponse,
    PlaceSuggestionResponse,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { PlaceSearchGateway } from '../ports/place-search.gateway';

// The places a scenario gives, none by default, or one refusal; each query is logged.
export class FakePlaceSearchGateway extends PlaceSearchGateway {
    readonly queries: string[] = [];
    private places: readonly PlaceSuggestionResponse[] = [];
    private refusal: ApiError | null = null;

    givenPlaces(places: readonly PlaceSuggestionResponse[]): void {
        this.places = places;
    }

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override search(
        query: string,
    ): Promise<Result<PlaceSuggestionListResponse, ApiError>> {
        this.queries.push(query);
        return Promise.resolve(
            this.refusal === null
                ? ok({ items: [...this.places] })
                : fail(this.refusal),
        );
    }
}
