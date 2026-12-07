import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { OutingPriceRange } from '@cocooning/couple-shared-kernel/enums';
import { isSameOutingArea, type OutingArea } from './outing-area';
import { isSameOutingText } from './outing-search-text';

// R11: the choices of the Filtres sheet, group by group; an empty group filters nothing.
export type OutingFilters = {
    readonly labelIds: readonly string[];
    readonly priceRanges: readonly OutingPriceRange[];
    readonly areas: readonly OutingArea[];
    readonly cuisines: readonly string[];
};

export const NO_OUTING_FILTERS: OutingFilters = {
    labelIds: [],
    priceRanges: [],
    areas: [],
    cuisines: [],
};

type Filterable = Pick<
    OutingResponse,
    'labelId' | 'priceRange' | 'area' | 'cuisine'
>;

const matchesGroup = <C, V>(
    chosen: readonly C[],
    value: V | null,
    isMatch: (choice: C, value: V) => boolean,
): boolean =>
    chosen.length === 0 ||
    (value !== null && chosen.some((choice) => isMatch(choice, value)));

const matchesFilters = (outing: Filterable, filters: OutingFilters): boolean =>
    matchesGroup(
        filters.labelIds,
        outing.labelId,
        (id, labelId) => id === labelId,
    ) &&
    matchesGroup(
        filters.priceRanges,
        outing.priceRange,
        (range, priceRange) => range === priceRange,
    ) &&
    matchesGroup(filters.areas, outing.area, isSameOutingArea) &&
    matchesGroup(filters.cuisines, outing.cuisine, isSameOutingText);

// R11: OR inside a group, AND across groups. R4, R10: a date without a price range or without an area never matches a
// price or area filter, whatever its fixed price; the order of the list is kept.
export const filterOutings = <T extends Filterable>(
    outings: readonly T[],
    filters: OutingFilters,
): readonly T[] => outings.filter((outing) => matchesFilters(outing, filters));
