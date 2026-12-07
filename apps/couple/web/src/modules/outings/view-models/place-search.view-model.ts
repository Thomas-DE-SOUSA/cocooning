import type { PlaceSuggestionResponse } from '@cocooning/couple-contract/outings';

export const PlaceSearchStatusEnum = {
    IDLE: 'IDLE',
    SEARCHING: 'SEARCHING',
    FOUND: 'FOUND',
    UNAVAILABLE: 'UNAVAILABLE',
} as const;

// R9: the places found on OpenStreetMap for the search; Photon down hides them, « Remplir à la main » stays.
export type PlaceSearchState =
    | {
          readonly status:
              | typeof PlaceSearchStatusEnum.IDLE
              | typeof PlaceSearchStatusEnum.SEARCHING
              | typeof PlaceSearchStatusEnum.UNAVAILABLE;
      }
    | {
          readonly status: typeof PlaceSearchStatusEnum.FOUND;
          readonly places: readonly PlaceSuggestionResponse[];
      };
