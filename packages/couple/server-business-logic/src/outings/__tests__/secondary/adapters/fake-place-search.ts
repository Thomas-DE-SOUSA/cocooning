import { PlaceSearch } from '../../../domain/ports/place-search';
import type { PlaceLocation } from '../../../domain/value-objects/place-location';
import type { PlaceSuggestion } from '../../../domain/value-objects/place-suggestion';

// Photon of the specs: the places given by the test, or the refusal it chose; every text asked is recorded. An address
// is located at the first place given, or nowhere.
export class FakePlaceSearch extends PlaceSearch {
    private places: ReadonlyArray<PlaceSuggestion> = [];
    private failure: Error | null = null;
    queries: ReadonlyArray<string> = [];
    locatedAddresses: ReadonlyArray<string> = [];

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

    override locate(address: string): Promise<PlaceLocation | null> {
        this.locatedAddresses = [...this.locatedAddresses, address];
        if (this.failure !== null) return Promise.reject(this.failure);
        const [place] = this.places;
        if (place === undefined) return Promise.resolve(null);
        const { latitude, longitude, countryCode } = place;
        return Promise.resolve({ latitude, longitude, countryCode });
    }
}
