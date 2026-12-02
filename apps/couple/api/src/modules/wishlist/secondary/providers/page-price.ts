const EURO = 'EUR';
const CENTS_PER_EURO = 100;

// A price written 129.90, "129,90" or "1 299,00" by the shop.
export const numberOf = (value: unknown): number | null => {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value !== 'string') return null;
    const normalized = value.replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
    return Number.parseFloat(normalized);
};

// R2: a price in euro cents; a price in another currency, or without one, is left for the author to type.
export const priceCentsOf = (
    amount: number | null,
    currency: string | null,
): number | null => {
    if (amount === null || currency?.toUpperCase() !== EURO) return null;
    return Math.round(amount * CENTS_PER_EURO);
};
