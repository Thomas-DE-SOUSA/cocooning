import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { isSameOutingText } from './outing-search-text';

const CUISINE_LOCALE = 'fr';

// R5: the Cuisine group of the Filtres sheet, only the cuisines written on the dates of the current view, once each
// whatever its case or accents (the first spelling kept), in alphabetical order.
export const listOutingCuisines = (
    outings: readonly Pick<OutingResponse, 'cuisine'>[],
): readonly string[] => {
    const cuisines = outings.flatMap(({ cuisine }) =>
        cuisine === null ? [] : [cuisine],
    );
    return cuisines
        .filter(
            (cuisine, index) =>
                cuisines.findIndex((one) => isSameOutingText(one, cuisine)) ===
                index,
        )
        .sort((one, other) =>
            one.localeCompare(other, CUISINE_LOCALE, { sensitivity: 'base' }),
        );
};
