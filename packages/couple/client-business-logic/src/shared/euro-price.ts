const CENTS_PER_EURO = 100;
const EURO_CURRENCY = 'EUR';

const fractionDigitsOf = (cents: number): number =>
    cents % CENTS_PER_EURO === 0 ? 0 : 2;

// An amount in euro cents shown in the locale of the app, without cents when it is a whole number of euros.
export const formatEuroCents = (cents: number, locale: string): string => {
    const digits = fractionDigitsOf(cents);
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: EURO_CURRENCY,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(cents / CENTS_PER_EURO);
};

// The amount as a form shows it again for an edit or after « Remplir »: euros, a comma before the cents.
export const toEuroText = (cents: number | null): string => {
    if (cents === null) return '';
    const euros = Math.trunc(cents / CENTS_PER_EURO);
    const rest = cents % CENTS_PER_EURO;
    if (rest === 0) return String(euros);
    return `${euros},${String(rest).padStart(2, '0')}`;
};

const EURO_AMOUNT = /^(\d+)(?:[.,](\d{1,2}))?$/;
const SPACES = /\s/g;
const EURO_SIGN = /€$/;

// An amount typed in euros (« 12 », « 12,5 », « 1 299,99 € ») in cents; null when it is not an amount.
export const toEuroCents = (text: string): number | null => {
    const match = EURO_AMOUNT.exec(
        text.replace(SPACES, '').replace(EURO_SIGN, ''),
    );
    if (match === null) return null;
    const [, euros, cents = ''] = match;
    return Number(euros) * CENTS_PER_EURO + Number(cents.padEnd(2, '0'));
};
