import type { FactoryProvider } from '@nestjs/common';
import {
    PlaceSearch,
    SearchPlacesUseCase,
} from '@cocooning/couple-server-business-logic/outings';

// R9: the places of OpenStreetMap, through the PlaceSearch port alone (decision 0069).
export const PLACE_USE_CASES: ReadonlyArray<FactoryProvider> = [
    {
        provide: SearchPlacesUseCase,
        inject: [PlaceSearch],
        useFactory: (placeSearch: PlaceSearch) =>
            new SearchPlacesUseCase(placeSearch),
    },
];
