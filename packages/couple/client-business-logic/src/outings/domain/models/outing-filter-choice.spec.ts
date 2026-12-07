import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    isOutingFilterChosen,
    listOutingFilterChoices,
    type OutingFilterChoice,
    OutingFilterGroupEnum,
} from './outing-filter-choice';
import {
    removeOutingFilterChoice,
    toggleOutingFilterChoice,
} from './outing-filter-toggle';
import { NO_OUTING_FILTERS, type OutingFilters } from './outing-filters';

const { LABEL, PRICE_RANGE, AREA, CUISINE } = OutingFilterGroupEnum;
const PARIS_10 = { kind: OutingAreaKindEnum.PARIS_DISTRICT, district: 10 };
const RESTAURANT: OutingFilterChoice = { group: LABEL, labelId: 'label-1' };
const MEDIUM: OutingFilterChoice = {
    group: PRICE_RANGE,
    priceRange: OutingPriceRangeEnum.MEDIUM,
};
const TENTH: OutingFilterChoice = { group: AREA, area: PARIS_10 };
const ITALIAN: OutingFilterChoice = { group: CUISINE, cuisine: 'Italien' };
const CHOSEN: OutingFilters = {
    labelIds: ['label-1'],
    priceRanges: [OutingPriceRangeEnum.MEDIUM],
    areas: [PARIS_10],
    cuisines: ['Italien'],
};
const EVERY_CHOICE = [RESTAURANT, MEDIUM, TENTH, ITALIAN];

describe('Feature: the active filters as removable chips (R11)', () => {
    it('lists the chips group after group, as the sheet orders them', () => {
        expect(listOutingFilterChoices(CHOSEN)).toEqual(EVERY_CHOICE);
        expect(listOutingFilterChoices(NO_OUTING_FILTERS)).toEqual([]);
    });

    it.each(EVERY_CHOICE)('tells the $group choice chosen', (choice) => {
        expect(isOutingFilterChosen(CHOSEN, choice)).toBe(true);
        expect(isOutingFilterChosen(NO_OUTING_FILTERS, choice)).toBe(false);
    });

    it('tells an area or a cuisine chosen by its value, the cuisine without case', () => {
        expect(
            isOutingFilterChosen(CHOSEN, {
                group: AREA,
                area: { ...PARIS_10 },
            }),
        ).toBe(true);
        expect(
            isOutingFilterChosen(CHOSEN, {
                group: CUISINE,
                cuisine: 'italien',
            }),
        ).toBe(true);
    });

    it.each(EVERY_CHOICE)(
        'removes the $group chip and keeps the others',
        (choice) => {
            const left = removeOutingFilterChoice(CHOSEN, choice);
            expect(listOutingFilterChoices(left)).toEqual(
                EVERY_CHOICE.filter((one) => one !== choice),
            );
        },
    );

    it.each(EVERY_CHOICE)(
        'chooses the $group option once, then removes it',
        (choice) => {
            const chosen = toggleOutingFilterChoice(NO_OUTING_FILTERS, choice);
            expect(listOutingFilterChoices(chosen)).toEqual([choice]);
            expect(toggleOutingFilterChoice(chosen, choice)).toEqual(
                NO_OUTING_FILTERS,
            );
        },
    );
});
