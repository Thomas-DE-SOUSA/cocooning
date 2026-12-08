import {
    AROUND_ME_ASKING,
    AROUND_ME_NOT_ASKED,
    AROUND_ME_REFUSED,
    aroundMePositionOf,
    AroundMeStatusEnum,
    toAroundMeState,
} from './around-me';

describe('Feature: asking for my position (R17)', () => {
    it('has one status per step of the asking', () => {
        expect(AroundMeStatusEnum).toEqual({
            NOT_ASKED: 'NOT_ASKED',
            ASKING: 'ASKING',
            GRANTED: 'GRANTED',
            REFUSED: 'REFUSED',
            UNAVAILABLE: 'UNAVAILABLE',
        });
    });

    it('sorts by the position the phone gave', () => {
        const state = toAroundMeState(48.8566, 2.3522);
        expect(state).toEqual({
            status: AroundMeStatusEnum.GRANTED,
            position: { latitude: 48.8566, longitude: 2.3522 },
        });
        expect(aroundMePositionOf(state)).toEqual({
            latitude: 48.8566,
            longitude: 2.3522,
        });
    });

    it('cannot read a position out of bounds', () => {
        expect(toAroundMeState(Number.NaN, 2.3522)).toEqual({
            status: AroundMeStatusEnum.UNAVAILABLE,
        });
    });

    it.each([AROUND_ME_NOT_ASKED, AROUND_ME_ASKING, AROUND_ME_REFUSED])(
        'has no position to sort by while %p',
        (state) => {
            expect(aroundMePositionOf(state)).toBeNull();
        },
    );
});
