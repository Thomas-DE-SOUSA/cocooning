import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_NAME_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { isLatitude, isLongitude } from './coordinates';

// R9: a place found on OpenStreetMap; kind is its OpenStreetMap value (restaurant, bar, museum…).
export type PlaceSuggestion = {
    readonly name: string;
    readonly address: string | null;
    readonly postcode: string | null;
    readonly city: string | null;
    readonly countryCode: string | null;
    readonly latitude: number;
    readonly longitude: number;
    readonly kind: string | null;
};

const COUNTRY_CODE = /^[A-Za-z]{2}$/;

const nameOf = (raw: string): string =>
    raw.replace(/\s+/g, ' ').trim().slice(0, OUTING_NAME_MAX_LENGTH).trim();

const addressOf = (raw: string | null): string | null =>
    raw !== null && raw.length <= OUTING_ADDRESS_MAX_LENGTH ? raw : null;

const countryCodeOf = (raw: string | null): string | null =>
    raw !== null && COUNTRY_CODE.test(raw) ? raw.toUpperCase() : null;

const isUsable = (place: PlaceSuggestion): boolean =>
    nameOf(place.name) !== '' &&
    isLatitude(place.latitude) &&
    isLongitude(place.longitude);

// R9: only places the date form accepts as they are prefill it (R3, R10); a place without a name or a position is
// dropped, an address too long is left for the partner to type.
export const toPlaceSuggestions = (
    places: ReadonlyArray<PlaceSuggestion>,
): ReadonlyArray<PlaceSuggestion> =>
    places.filter(isUsable).map((place) => ({
        ...place,
        name: nameOf(place.name),
        address: addressOf(place.address),
        countryCode: countryCodeOf(place.countryCode),
    }));
