import type { OutingPriceRange } from '@cocooning/couple-shared-kernel/enums';
import { isSameOutingArea, type OutingArea } from './outing-area';
import type { OutingFilters } from './outing-filters';
import { isSameOutingText } from './outing-search-text';

// R11: the four groups of the Filtres sheet, in the order of the sheet and of the chips.
export const OutingFilterGroupEnum = {
    LABEL: 'LABEL',
    PRICE_RANGE: 'PRICE_RANGE',
    AREA: 'AREA',
    CUISINE: 'CUISINE',
} as const;

const { LABEL, PRICE_RANGE, AREA, CUISINE } = OutingFilterGroupEnum;

// One option of the sheet; once chosen, one removable chip under the search.
export type OutingFilterChoice =
    | { readonly group: typeof LABEL; readonly labelId: string }
    | {
          readonly group: typeof PRICE_RANGE;
          readonly priceRange: OutingPriceRange;
      }
    | { readonly group: typeof AREA; readonly area: OutingArea }
    | { readonly group: typeof CUISINE; readonly cuisine: string };

// R11: the chips of the active filters, group after group, each in the order it was chosen.
export const listOutingFilterChoices = (
    filters: OutingFilters,
): readonly OutingFilterChoice[] => [
    ...filters.labelIds.map((labelId) => ({ group: LABEL, labelId }) as const),
    ...filters.priceRanges.map(
        (priceRange) => ({ group: PRICE_RANGE, priceRange }) as const,
    ),
    ...filters.areas.map((area) => ({ group: AREA, area }) as const),
    ...filters.cuisines.map(
        (cuisine) => ({ group: CUISINE, cuisine }) as const,
    ),
];

// R11: whether an option of the sheet is chosen, so the sheet shows it filled.
export const isOutingFilterChosen = (
    filters: OutingFilters,
    choice: OutingFilterChoice,
): boolean => {
    switch (choice.group) {
        case LABEL:
            return filters.labelIds.includes(choice.labelId);
        case PRICE_RANGE:
            return filters.priceRanges.includes(choice.priceRange);
        case AREA:
            return filters.areas.some((area) =>
                isSameOutingArea(area, choice.area),
            );
        case CUISINE:
            return filters.cuisines.some((cuisine) =>
                isSameOutingText(cuisine, choice.cuisine),
            );
    }
};
