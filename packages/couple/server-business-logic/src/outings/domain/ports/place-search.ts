import type { PlaceSuggestion } from '../value-objects/place-suggestion';

// R9, decision 0069: the places of OpenStreetMap that match what the partner types, through Photon. The adapter calls
// only its configured address, never logs the text nor the places (core.md rule 33), and answers
// OUTING_PLACE_SEARCH_UNAVAILABLE when the service fails or is too slow: the screen then offers « Remplir à la main ».
export abstract class PlaceSearch {
    abstract search(query: string): Promise<ReadonlyArray<PlaceSuggestion>>;
}
