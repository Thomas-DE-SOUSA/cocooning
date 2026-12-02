import { WebAddressSchema } from '@cocooning/couple-contract/wishlist';
import { WISH_PRICE_MAX_CENTS } from '@cocooning/couple-shared-kernel/limits';
import { z } from 'zod';
import { toWishPriceCents } from '../../domain/models/wish-price';

const emptyToNull = (value: string): string | null =>
    value === '' ? null : value;

const isPriceText = (text: string): boolean =>
    text === '' || toWishPriceCents(text) !== null;

const isWithinPriceBound = (priceCents: number | null): boolean =>
    priceCents === null || priceCents <= WISH_PRICE_MAX_CENTS;

const isWebAddress = (value: string): boolean =>
    value === '' || WebAddressSchema.safeParse(value).success;

// R2: a free detail of the wish; an empty input is no value.
export const optionalText = (maxLength: number, tooLong: string) =>
    z.string().trim().max(maxLength, tooLong).transform(emptyToNull);

// R2: the price typed in euros becomes cents, as the API reads it; an empty input is no price.
export const priceText = (invalid: string, tooHigh: string) =>
    z
        .string()
        .trim()
        .refine(isPriceText, { error: invalid, abort: true })
        .transform((text) => (text === '' ? null : toWishPriceCents(text)))
        .refine(isWithinPriceBound, { error: tooHigh });

// R2: an http(s) address bounded like the contract's WebAddressSchema; an empty input is no link.
export const linkText = (maxLength: number, tooLong: string, invalid: string) =>
    z
        .string()
        .trim()
        .max(maxLength, { error: tooLong, abort: true })
        .refine(isWebAddress, { error: invalid })
        .transform(emptyToNull);
