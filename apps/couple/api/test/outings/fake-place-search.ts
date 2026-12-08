import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingsException,
    type PlaceLocation,
    PlaceSearch,
    type PlaceSuggestion,
} from '@cocooning/couple-server-business-logic/outings';

// Photon of the specs: no spec reaches it. Every text asked is recorded; the places are those the spec gives, none by
// default, or the refusal of an unavailable Photon after failNextSearches(). An address is located at the first place.
export class FakePlaceSearch extends PlaceSearch {
    private places: ReadonlyArray<PlaceSuggestion> = [];
    private failing = false;
    queries: ReadonlyArray<string> = [];

    reset(): void {
        this.places = [];
        this.failing = false;
        this.queries = [];
    }

    willFind(places: ReadonlyArray<PlaceSuggestion>): void {
        this.places = places;
    }

    failNextSearches(): void {
        this.failing = true;
    }

    override search(query: string): Promise<ReadonlyArray<PlaceSuggestion>> {
        this.queries = [...this.queries, query];
        if (!this.failing) return Promise.resolve(this.places);
        return this.unavailable();
    }

    override locate(address: string): Promise<PlaceLocation | null> {
        this.queries = [...this.queries, address];
        if (this.failing) return this.unavailable();
        const [place] = this.places;
        if (place === undefined) return Promise.resolve(null);
        const { latitude, longitude, countryCode } = place;
        return Promise.resolve({ latitude, longitude, countryCode });
    }

    private unavailable(): Promise<never> {
        return Promise.reject(
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                message: 'Place search unavailable',
            }),
        );
    }
}
