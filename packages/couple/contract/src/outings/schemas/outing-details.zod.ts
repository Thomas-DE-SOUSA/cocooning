import { OutingPriceRangeEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    OUTING_ADDRESS_MAX_LENGTH,
    OUTING_CUISINE_MAX_LENGTH,
    OUTING_FIXED_PRICE_MAX_CENTS,
    OUTING_LATITUDE_MAX_DEGREES,
    OUTING_LINK_MAX_LENGTH,
    OUTING_LONGITUDE_MAX_DEGREES,
    OUTING_NAME_MAX_LENGTH,
    OUTING_NOTE_MAX_LENGTH,
} from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';

const optionalText = (max: number) => z.string().trim().max(max).nullable();
const degrees = (max: number) => z.number().min(-max).max(max).nullable();

// The details typed in the date form, sent whole at creation and at each edit (R3 to R5, R10).
// The domain checks them again, that the link is an http(s) address, that the label is the couple's and that only a
// Restaurant has a cuisine. countryCode is the ISO country of a place found; without it, France is assumed.
// latitude and longitude are the position of a place found (decision 0069), both or neither.
export const OutingDetailsSchema = z.object({
    name: z.string().trim().min(1).max(OUTING_NAME_MAX_LENGTH),
    labelId: z.uuid(),
    address: optionalText(OUTING_ADDRESS_MAX_LENGTH),
    countryCode: z
        .string()
        .regex(/^[A-Za-z]{2}$/)
        .nullable(),
    priceRange: z.enum(Object.values(OutingPriceRangeEnum)).nullable(),
    fixedPriceCents: z
        .int()
        .min(0)
        .max(OUTING_FIXED_PRICE_MAX_CENTS)
        .nullable(),
    cuisine: optionalText(OUTING_CUISINE_MAX_LENGTH),
    link: optionalText(OUTING_LINK_MAX_LENGTH),
    note: optionalText(OUTING_NOTE_MAX_LENGTH),
    latitude: degrees(OUTING_LATITUDE_MAX_DEGREES),
    longitude: degrees(OUTING_LONGITUDE_MAX_DEGREES),
});

type Coordinates = {
    readonly latitude: number | null;
    readonly longitude: number | null;
};

// The .refine() of every request that carries the details: a position has both its coordinates, or none.
export const hasBothCoordinatesOrNeither = ({
    latitude,
    longitude,
}: Coordinates): boolean => (latitude === null) === (longitude === null);

export const POSITION_ISSUE = {
    path: ['longitude'],
    message: 'Both coordinates or neither',
};
