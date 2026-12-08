import {
    A_RESTAURANT_OUTING_LABEL,
    AN_OUTING_LABEL_LIST,
} from '@cocooning/couple-client-business-logic/testing';
import { NO_OUTING_FILTERS } from '@cocooning/couple-client-business-logic/outings';
import type { OutingCard } from '../view-models/outing-card.view-model';
import { presentOutingFilterGroups } from './outing-filter-groups.presenter';

const aCard = (district: number, cuisine: string | null): OutingCard => ({
    outingId: `${district}-${cuisine}`,
    name: 'Un date',
    address: null,
    cuisine,
    labelId: A_RESTAURANT_OUTING_LABEL.outingLabelId,
    priceRange: null,
    area: { kind: 'PARIS_DISTRICT', district },
    isOwner: true,
    latitude: null,
    longitude: null,
    href: '/dates/x',
    areaText: null,
    price: null,
    label: A_RESTAURANT_OUTING_LABEL,
    isShared: true,
    photoSrc: null,
});

describe('Feature: the groups of the Filtres sheet (R4, R5, R10, R11)', () => {
    const cards = [
        aCard(10, 'Italien'),
        aCard(10, 'italien'),
        aCard(11, null),
        aCard(18, null),
        aCard(2, null),
    ];

    it('counts each label of the couple, 0 included, and marks the chosen ones', () => {
        const groups = presentOutingFilterGroups(
            cards,
            AN_OUTING_LABEL_LIST.items,
            {
                ...NO_OUTING_FILTERS,
                labelIds: [A_RESTAURANT_OUTING_LABEL.outingLabelId],
            },
        );

        expect(
            groups.labels.map(({ name, count, isChosen }) => [
                name,
                count,
                isChosen,
            ]),
        ).toEqual([
            ['Restaurant', 5, true],
            ['Expo', 0, false],
        ]);
    });

    it('R10: shows the three districts with the most dates, the others under « Autres… », then the wider areas', () => {
        const groups = presentOutingFilterGroups(cards, [], NO_OUTING_FILTERS);

        const districtOf = ({
            choice,
        }: {
            choice: { group: string; area?: { district: number | null } };
        }) => choice.area?.district;
        expect(groups.topDistricts.map(districtOf)).toEqual([10, 2, 11]);
        expect(groups.otherDistricts.map(districtOf)).toEqual([18]);
        expect(groups.widerAreas).toHaveLength(3);
        expect(groups.priceRanges).toHaveLength(3);
    });

    it('R5: offers each cuisine written once', () => {
        const groups = presentOutingFilterGroups(cards, [], NO_OUTING_FILTERS);

        expect(groups.cuisines.map(({ choice }) => choice)).toEqual([
            { group: 'CUISINE', cuisine: 'Italien' },
        ]);
    });
});
