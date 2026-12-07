import type { PlaceSuggestionResponse } from '@cocooning/couple-contract/outings';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';

// The fields of the « Nouveau date » sheet a place found fills; the rest stays as the partner left it.
export type PlaceFormFields = {
    readonly name: string;
    readonly address: string;
    readonly countryCode: string | null;
    readonly latitude: number;
    readonly longitude: number;
};

const ADDRESS_PART_SEPARATOR = ', ';

const joinPresent = (parts: readonly (string | null)[], separator: string) =>
    parts
        .filter((part): part is string => part !== null && part !== '')
        .join(separator);

// R9, R10: the address line keeps the postcode, from which the API reads the area (« 39 bd de Magenta, 75010 Paris »).
const addressLineOf = ({ address, postcode, city }: PlaceSuggestionResponse) =>
    joinPresent(
        [address, joinPresent([postcode, city], ' ')],
        ADDRESS_PART_SEPARATOR,
    );

// R9: choosing a place opens « Nouveau date » with its name, its address, its country and its position, cut to the
// bounds of the form.
export const toPlaceFormFields = (
    place: PlaceSuggestionResponse,
): PlaceFormFields => ({
    name: place.name.slice(0, OUTING_NAME_MAX_LENGTH),
    address: addressLineOf(place).slice(0, OUTING_ADDRESS_MAX_LENGTH),
    countryCode: place.countryCode,
    latitude: place.latitude,
    longitude: place.longitude,
});
