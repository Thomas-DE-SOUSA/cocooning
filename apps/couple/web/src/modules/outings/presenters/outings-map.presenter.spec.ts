import type { OutingCard } from '../view-models/outing-card.view-model';
import {
    DA_MIMMO_CARD,
    ORANGERIE_CARD,
} from '../ui/views/__tests__/outing-cards';
import { presentOutingsMap } from './outings-map.presenter';

describe('Feature: the pins of the map (R15)', () => {
    it('makes one pin per date with a position, in its label colour, and the box that shows them all', () => {
        const unlabelled: OutingCard = {
            ...DA_MIMMO_CARD,
            outingId: 'unlabelled',
            label: null,
        };
        const withoutAddress: OutingCard = {
            ...ORANGERIE_CARD,
            outingId: 'etretat',
            latitude: null,
            longitude: null,
        };

        const map = presentOutingsMap(
            [DA_MIMMO_CARD, unlabelled, withoutAddress, ORANGERIE_CARD],
            'PLANNED',
        );

        expect(
            map.pins.map(({ outingId, color }) => [outingId, color]),
        ).toEqual([
            ['da-mimmo', DA_MIMMO_CARD.label?.color],
            ['unlabelled', null],
            ['orangerie', ORANGERIE_CARD.label?.color],
        ]);
        expect(map.bounds).toEqual({
            south: 48.8638,
            west: 2.3226,
            north: 48.8738,
            east: 2.3561,
        });
    });

    it('marks the pins of « Souvenirs » as memories', () => {
        const map = presentOutingsMap([DA_MIMMO_CARD], 'MEMORY');

        expect(map.pins.map(({ kind }) => kind)).toEqual(['MEMORY']);
    });

    it('has no box without a pin', () => {
        expect(presentOutingsMap([], 'PLANNED')).toEqual({
            pins: [],
            bounds: null,
        });
    });
});
