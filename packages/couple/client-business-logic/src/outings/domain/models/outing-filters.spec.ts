import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    A_PRIVATE_OUTING,
    A_RESTAURANT_OUTING_LABEL,
    AN_EXPO_OUTING_LABEL,
    AN_OUTING,
} from '../../../testing/outings-fixtures';
import { filterOutings, NO_OUTING_FILTERS } from './outing-filters';

const PARIS_10 = { kind: OutingAreaKindEnum.PARIS_DISTRICT, district: 10 };
const NOWHERE = {
    ...AN_OUTING,
    outingId: 'nowhere',
    name: 'Sans adresse',
    area: null,
    priceRange: null,
    fixedPriceCents: 1500,
    cuisine: null,
};
const OUTINGS = [AN_OUTING, A_PRIVATE_OUTING, NOWHERE];

const namesKept = (filters: Partial<typeof NO_OUTING_FILTERS>) =>
    filterOutings(OUTINGS, { ...NO_OUTING_FILTERS, ...filters }).map(
        ({ name }) => name,
    );

describe('Feature: the filters of the list (R4, R10, R11)', () => {
    it('keeps every date without a filter', () => {
        expect(filterOutings(OUTINGS, NO_OUTING_FILTERS)).toEqual(OUTINGS);
    });

    it('adds the choices of one group (Restaurant or Expo)', () => {
        expect(
            namesKept({
                labelIds: [
                    A_RESTAURANT_OUTING_LABEL.outingLabelId,
                    AN_EXPO_OUTING_LABEL.outingLabelId,
                ],
            }),
        ).toEqual(['Da Mimmo', 'Musée de l’Orangerie', 'Sans adresse']);
    });

    it('combines the groups (Restaurant and €)', () => {
        expect(
            namesKept({
                labelIds: [A_RESTAURANT_OUTING_LABEL.outingLabelId],
                priceRanges: [OutingPriceRangeEnum.LOW],
            }),
        ).toEqual([]);
    });

    it('never keeps a date with only a fixed price for a price range (R4)', () => {
        expect(
            namesKept({
                priceRanges: [
                    OutingPriceRangeEnum.LOW,
                    OutingPriceRangeEnum.MEDIUM,
                ],
            }),
        ).toEqual(['Da Mimmo', 'Musée de l’Orangerie']);
    });

    it('never keeps a date without an area for an area (R10)', () => {
        expect(namesKept({ areas: [PARIS_10] })).toEqual(['Da Mimmo']);
        expect(
            namesKept({
                areas: [{ kind: OutingAreaKindEnum.FRANCE, district: null }],
            }),
        ).toEqual([]);
    });

    it('reads a cuisine without case nor accents', () => {
        expect(namesKept({ cuisines: ['italien'] })).toEqual(['Da Mimmo']);
    });
});
