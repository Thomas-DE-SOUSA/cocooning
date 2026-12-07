import { OutingAreaKindEnum } from '@cocooning/couple-shared-kernel/enums';
import {
    A_PRIVATE_OUTING,
    A_RESTAURANT_OUTING_LABEL,
    AN_EXPO_OUTING_LABEL,
    AN_OUTING,
    AN_OUTING_LABEL_LIST,
} from '../../../testing/outings-fixtures';
import { presentOutingAreaOptions } from './outing-area-options';
import { listOutingCuisines } from './outing-cuisines';
import { countOutingsByLabel } from './outing-label-counts';

const { PARIS_DISTRICT, AROUND_PARIS, FRANCE, WORLD } = OutingAreaKindEnum;

const inDistrict = (district: number) => ({
    area: { kind: PARIS_DISTRICT, district },
});

describe('Feature: the options of the Filtres sheet (R5, R10, R11)', () => {
    it('counts the dates of each label of the couple, a label on none at 0', () => {
        expect(
            countOutingsByLabel(
                [AN_OUTING, AN_OUTING, A_PRIVATE_OUTING],
                AN_OUTING_LABEL_LIST.items,
            ),
        ).toEqual([
            { label: A_RESTAURANT_OUTING_LABEL, count: 2 },
            { label: AN_EXPO_OUTING_LABEL, count: 1 },
        ]);
        expect(countOutingsByLabel([], [A_RESTAURANT_OUTING_LABEL])).toEqual([
            { label: A_RESTAURANT_OUTING_LABEL, count: 0 },
        ]);
    });

    it('ranks the districts by their dates, the rest under « Autres… » in their order', () => {
        const outings = [
            ...[11, 18, 10, 10, 11, 10, 5, 3].map(inDistrict),
            { area: null },
            { area: { kind: FRANCE, district: null } },
        ];
        expect(presentOutingAreaOptions(outings)).toEqual({
            topDistricts: [
                { district: 10, count: 3 },
                { district: 11, count: 2 },
                { district: 3, count: 1 },
            ],
            otherDistricts: [
                { district: 5, count: 1 },
                { district: 18, count: 1 },
            ],
            widerAreas: [AROUND_PARIS, FRANCE, WORLD],
        });
    });

    it('shows no district when no date is in Paris', () => {
        expect(presentOutingAreaOptions([{ area: null }])).toEqual({
            topDistricts: [],
            otherDistricts: [],
            widerAreas: [AROUND_PARIS, FRANCE, WORLD],
        });
    });

    it('lists the cuisines written on the dates once each, alphabetically', () => {
        expect(
            listOutingCuisines([
                { cuisine: 'Japonais' },
                { cuisine: null },
                { cuisine: 'coréen' },
                { cuisine: 'Coreen' },
                { cuisine: 'Italien' },
            ]),
        ).toEqual(['coréen', 'Italien', 'Japonais']);
    });
});
