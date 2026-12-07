import {
    type PlaceSuggestion,
    toPlaceSuggestions,
} from '../../domain/value-objects/place-suggestion';

export type PlaceSuggestionView = PlaceSuggestion;

// R9: only places the date form accepts as they are reach the screen.
export const toPlaceSuggestionViews = (
    places: ReadonlyArray<PlaceSuggestion>,
): ReadonlyArray<PlaceSuggestionView> => toPlaceSuggestions(places);
