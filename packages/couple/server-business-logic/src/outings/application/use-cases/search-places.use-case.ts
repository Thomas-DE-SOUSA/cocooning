import type { PlaceSearch } from '../../domain/ports/place-search';
import {
    type PlaceSuggestionView,
    toPlaceSuggestionViews,
} from '../mappers/place-suggestion-view.mapper';

export type SearchPlacesCommand = {
    readonly query: string;
};

// R9: the places found on OpenStreetMap, after our own dates (searched by the phone). No context: nothing of the
// couple is read or written (the route still needs a formed couple).
export class SearchPlacesUseCase {
    constructor(private readonly placeSearch: PlaceSearch) {}

    async execute(
        command: SearchPlacesCommand,
    ): Promise<ReadonlyArray<PlaceSuggestionView>> {
        return toPlaceSuggestionViews(
            await this.placeSearch.search(command.query),
        );
    }
}
