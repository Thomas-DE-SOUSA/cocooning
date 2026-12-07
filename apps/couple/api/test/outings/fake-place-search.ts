import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import {
    OutingsException,
    PlaceSearch,
    type PlaceSuggestion,
} from '@cocooning/couple-server-business-logic/outings';

// Photon of the specs: no spec reaches it. Every text asked is recorded; the places are those the spec gives, none by
// default, or the refusal of an unavailable Photon after failNextSearches().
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
        return Promise.reject(
            new OutingsException({
                code: OutingsExceptionCodeEnum.OUTING_PLACE_SEARCH_UNAVAILABLE,
                message: 'Place search unavailable',
            }),
        );
    }
}
