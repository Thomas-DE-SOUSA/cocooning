import type { OutingSnapshot } from '../models/outing.aggregate.type';
import { OutingAddress } from '../value-objects/outing-address.vo';
import type { OutingDetails } from '../value-objects/outing-details';
import { OutingPosition } from '../value-objects/outing-position.vo';
import type { PlaceLocation } from '../value-objects/place-location';
import { resolveOutingArea } from './outing-area.resolver';

const COUNTRY_CODE = /^[A-Za-z]{2}$/;

const countryCodeOf = (raw: string | null): string | null =>
    raw !== null && COUNTRY_CODE.test(raw) ? raw.toUpperCase() : null;

const withAddress = (
    details: OutingDetails,
    address: OutingAddress,
    position: OutingPosition | null,
): OutingDetails => ({
    ...details,
    address,
    area: resolveOutingArea(address),
    position,
});

// R15, decision 0071: the position found for the address; its country only when the date has none, and the area
// computed again from it (R10).
export const locatedOutingDetails = (
    details: OutingDetails,
    location: PlaceLocation,
): OutingDetails => {
    if (details.address === null) return details;
    const { value, countryCode } = details.address;
    const country =
        countryCode === null
            ? countryCodeOf(location.countryCode)
            : countryCode;
    const position = OutingPosition.from(location.latitude, location.longitude);
    return withAddress(details, OutingAddress.from(value, country), position);
};

const previousPositionOf = (previous: OutingSnapshot): OutingPosition | null =>
    previous.latitude === null || previous.longitude === null
        ? null
        : OutingPosition.from(previous.latitude, previous.longitude);

// R15, decision 0071: the form sends back the place it showed. The same address keeps the position it had; a new
// address sent with the previous position and country drops both, to be looked up again.
export const keptOutingPlace = (
    details: OutingDetails,
    previous: OutingSnapshot,
): OutingDetails => {
    const previousPosition = previousPositionOf(previous);
    if (details.address === null || previousPosition === null) return details;
    if (details.address.value === previous.address)
        return details.position === null
            ? { ...details, position: previousPosition }
            : details;
    if (details.position === null || !details.position.equals(previousPosition))
        return details;
    const country =
        details.address.countryCode === previous.countryCode
            ? null
            : details.address.countryCode;
    const address = OutingAddress.from(details.address.value, country);
    return withAddress(details, address, null);
};
