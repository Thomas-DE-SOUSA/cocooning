import { z } from 'zod';
import { toEuroCents } from './euro-price';

const WebAddressSchema = z.url({ protocol: /^https?$/ });

const emptyToNull = (value: string): string | null =>
    value === '' ? null : value;

const isEuroText = (text: string): boolean =>
    text === '' || toEuroCents(text) !== null;

const isWebAddress = (value: string): boolean =>
    value === '' || WebAddressSchema.safeParse(value).success;

// A free detail of a form; an empty input is no value.
export const optionalText = (maxLength: number, tooLong: string) =>
    z.string().trim().max(maxLength, tooLong).transform(emptyToNull);

// An amount typed in euros becomes cents, as the API reads it, at most maxCents; an empty input is no amount.
export const euroPriceText = (
    maxCents: number,
    invalid: string,
    tooHigh: string,
) =>
    z
        .string()
        .trim()
        .refine(isEuroText, { error: invalid, abort: true })
        .transform((text) => (text === '' ? null : toEuroCents(text)))
        .refine((cents) => cents === null || cents <= maxCents, {
            error: tooHigh,
        });

// An http(s) address of at most maxLength signs; an empty input is no link.
export const linkText = (maxLength: number, tooLong: string, invalid: string) =>
    z
        .string()
        .trim()
        .max(maxLength, { error: tooLong, abort: true })
        .refine(isWebAddress, { error: invalid })
        .transform(emptyToNull);
