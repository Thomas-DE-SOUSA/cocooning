import { PlaceSearch } from '../../../domain/ports/place-search';
import type { PlaceSuggestion } from '../../../domain/value-objects/place-suggestion';

// Photon of the specs: the places given by the test, or the refusal it chose; every text asked is recorded.
export class FakePlaceSearch extends PlaceSearch {
    private places: ReadonlyArray<PlaceSuggestion> = [];
    private failure: Error | null = null;
    queries: ReadonlyArray<string> = [];

    willFind(places: ReadonlyArray<PlaceSuggestion>): void {
        this.places = places;
    }

    willFail(failure: Error): void {
        this.failure = failure;
    }

    override search(query: string): Promise<ReadonlyArray<PlaceSuggestion>> {
        this.queries = [...this.queries, query];
        if (this.failure !== null) return Promise.reject(this.failure);
        return Promise.resolve(this.places);
    }
}
