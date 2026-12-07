import { isSameOutingArea } from './outing-area';
import {
    isOutingFilterChosen,
    type OutingFilterChoice,
    OutingFilterGroupEnum,
} from './outing-filter-choice';
import type { OutingFilters } from './outing-filters';
import { isSameOutingText } from './outing-search-text';

const { LABEL, PRICE_RANGE, AREA, CUISINE } = OutingFilterGroupEnum;

const withChoice = (
    filters: OutingFilters,
    choice: OutingFilterChoice,
): OutingFilters => {
    switch (choice.group) {
        case LABEL:
            return {
                ...filters,
                labelIds: [...filters.labelIds, choice.labelId],
            };
        case PRICE_RANGE:
            return {
                ...filters,
                priceRanges: [...filters.priceRanges, choice.priceRange],
            };
        case AREA:
            return { ...filters, areas: [...filters.areas, choice.area] };
        case CUISINE:
            return {
                ...filters,
                cuisines: [...filters.cuisines, choice.cuisine],
            };
    }
};

// R11: a chip removed with one gesture; the other filters stay.
export const removeOutingFilterChoice = (
    filters: OutingFilters,
    choice: OutingFilterChoice,
): OutingFilters => {
    switch (choice.group) {
        case LABEL:
            return {
                ...filters,
                labelIds: filters.labelIds.filter(
                    (id) => id !== choice.labelId,
                ),
            };
        case PRICE_RANGE:
            return {
                ...filters,
                priceRanges: filters.priceRanges.filter(
                    (range) => range !== choice.priceRange,
                ),
            };
        case AREA:
            return {
                ...filters,
                areas: filters.areas.filter(
                    (area) => !isSameOutingArea(area, choice.area),
                ),
            };
        case CUISINE:
            return {
                ...filters,
                cuisines: filters.cuisines.filter(
                    (cuisine) => !isSameOutingText(cuisine, choice.cuisine),
                ),
            };
    }
};

// R11: an option of the sheet touched, chosen when it was not, removed when it was.
export const toggleOutingFilterChoice = (
    filters: OutingFilters,
    choice: OutingFilterChoice,
): OutingFilters =>
    isOutingFilterChosen(filters, choice)
        ? removeOutingFilterChoice(filters, choice)
        : withChoice(filters, choice);
