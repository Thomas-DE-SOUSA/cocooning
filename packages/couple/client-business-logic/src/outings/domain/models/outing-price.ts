import type { OutingResponse } from '@cocooning/couple-contract/outings';
import {
    type OutingPriceRange,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { formatEuroCents } from '../../../shared/euro-price';

// R4: a price range is written with euro signs, €, €€ or €€€.
export const OUTING_PRICE_RANGE_SIGNS: Readonly<
    Record<OutingPriceRange, string>
> = {
    [OutingPriceRangeEnum.LOW]: '€',
    [OutingPriceRangeEnum.MEDIUM]: '€€',
    [OutingPriceRangeEnum.HIGH]: '€€€',
};

const PRICE_SEPARATOR = ' · ';

type Priced = Pick<OutingResponse, 'priceRange' | 'fixedPriceCents'>;

// R4: the price of a date card, its range then its fixed price per person (« € · 12,50 € »), either alone, or
// nothing when it has neither. The fixed price is written by formatEuroCents.
export const formatOutingPrice = (
    { priceRange, fixedPriceCents }: Priced,
    locale: string,
): string | null => {
    const parts = [
        priceRange === null ? null : OUTING_PRICE_RANGE_SIGNS[priceRange],
        fixedPriceCents === null
            ? null
            : formatEuroCents(fixedPriceCents, locale),
    ].filter((part): part is string => part !== null);
    return parts.length === 0 ? null : parts.join(PRICE_SEPARATOR);
};
