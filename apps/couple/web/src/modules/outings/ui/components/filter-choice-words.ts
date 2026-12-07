import {
    OUTING_PRICE_RANGE_SIGNS,
    type OutingFilterChoice,
    OutingFilterGroupEnum,
    presentOutingArea,
} from '@cocooning/couple-client-business-logic/outings';
import type { OutingLabelResponse } from '@cocooning/couple-contract/outings';
import type { TFunction } from 'i18next';
import { areaWords } from './area-words';

// R11: the words of a chip or an option: the label name, € to €€€, the area, the cuisine as written.
export function filterChoiceWords(
    t: TFunction,
    choice: OutingFilterChoice,
    labels: readonly OutingLabelResponse[],
): string {
    switch (choice.group) {
        case OutingFilterGroupEnum.LABEL:
            return (
                labels.find((label) => label.outingLabelId === choice.labelId)
                    ?.name ?? ''
            );
        case OutingFilterGroupEnum.PRICE_RANGE:
            return OUTING_PRICE_RANGE_SIGNS[choice.priceRange];
        case OutingFilterGroupEnum.AREA:
            return areaWords(t, presentOutingArea(choice.area)) ?? '';
        case OutingFilterGroupEnum.CUISINE:
            return choice.cuisine;
    }
}

// A stable React key for a choice.
export const filterChoiceKey = (choice: OutingFilterChoice): string =>
    JSON.stringify(choice);
