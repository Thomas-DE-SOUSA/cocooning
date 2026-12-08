import type { OutingCard } from '../view-models/outing-card.view-model';
import {
    DA_MIMMO_CARD,
    ORANGERIE_CARD,
} from '../ui/views/__tests__/outing-cards';
import { presentOutingsAroundMe } from './outings-around-me.presenter';

const ETRETAT: OutingCard = {
    ...ORANGERIE_CARD,
    outingId: 'etretat',
    latitude: null,
    longitude: null,
};

describe('Feature: « Autour de moi » sorts the dates of the view (R16)', () => {
    it('puts the nearest first with its distance, marks it, and keeps the dates without a position apart', () => {
        const nearOrangerie = { latitude: 48.8655, longitude: 2.3226 };

        const aroundMe = presentOutingsAroundMe(
            [DA_MIMMO_CARD, ETRETAT, ORANGERIE_CARD],
            nearOrangerie,
        );

        expect(
            aroundMe.nearby.map(({ card, distance, isNearest }) => [
                card.outingId,
                distance,
                isNearest,
            ]),
        ).toEqual([
            ['orangerie', { unit: 'METERS', value: '200' }, true],
            ['da-mimmo', { unit: 'KILOMETERS', value: '2,6' }, false],
        ]);
        expect(aroundMe.withoutPosition).toEqual([ETRETAT]);
    });
});
