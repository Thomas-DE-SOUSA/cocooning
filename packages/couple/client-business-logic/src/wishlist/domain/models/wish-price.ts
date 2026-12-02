const CENTS_PER_EURO = 100;
const WISH_PRICE_CURRENCY = 'EUR';

const fractionDigitsOf = (priceCents: number): number =>
    priceCents % CENTS_PER_EURO === 0 ? 0 : 2;

// R2: a price in euro cents shown in the locale of the app, without cents when it is a whole number of euros.
export const formatWishPrice = (priceCents: number, locale: string): string => {
    const digits = fractionDigitsOf(priceCents);
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: WISH_PRICE_CURRENCY,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(priceCents / CENTS_PER_EURO);
};

// The price as the form shows it again for an edit or after « Remplir »: euros, a comma before the cents.
export const toWishPriceText = (priceCents: number | null): string => {
    if (priceCents === null) return '';
    const euros = Math.trunc(priceCents / CENTS_PER_EURO);
    const cents = priceCents % CENTS_PER_EURO;
    if (cents === 0) return String(euros);
    return `${euros},${String(cents).padStart(2, '0')}`;
};

const EURO_AMOUNT = /^(\d+)(?:[.,](\d{1,2}))?$/;
const SPACES = /\s/g;
const EURO_SIGN = /€$/;

// The price typed in euros (« 12 », « 12,5 », « 1 299,99 € ») in cents; null when it is not an amount.
export const toWishPriceCents = (text: string): number | null => {
    const match = EURO_AMOUNT.exec(
        text.replace(SPACES, '').replace(EURO_SIGN, ''),
    );
    if (match === null) return null;
    const [, euros, cents = ''] = match;
    return Number(euros) * CENTS_PER_EURO + Number(cents.padEnd(2, '0'));
};
