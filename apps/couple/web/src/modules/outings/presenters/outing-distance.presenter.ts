import {
    distanceInMeters,
    formatDistance,
    type GeoPoint,
    outingPositionOf,
} from '@cocooning/couple-client-business-logic/outings';
import { I18N_CONFIG } from '@/i18n/config';
import type { OutingCard } from '../view-models/outing-card.view-model';
import type { OutingDistanceText } from '../view-models/outings-map.view-model';

const NUMBER_FORMAT = new Intl.NumberFormat(I18N_CONFIG.defaultLocale);

// R16: « 450 », « 1,2 » or « 12 » with its unit, for « à 450 m », « à 1,2 km », « à 12 km ».
export const presentOutingDistance = (meters: number): OutingDistanceText => {
    const { unit, value } = formatDistance(meters);
    return { unit, value: NUMBER_FORMAT.format(value) };
};

// R16: how far a date is from me, null without my position or without its own.
export const presentDistanceFromMe = (
    card: OutingCard,
    position: GeoPoint | null,
): OutingDistanceText | null => {
    const place = outingPositionOf(card);
    if (position === null || place === null) return null;
    return presentOutingDistance(distanceInMeters(position, place));
};
