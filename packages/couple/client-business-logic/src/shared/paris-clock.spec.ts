import { toParisMoment } from './paris-clock';

describe('Feature: an instant on the Paris wall clock (decision 0047)', () => {
    it.each([
        ['a winter morning', '2026-12-08T07:12:00.000Z', '2026-12-08', '08:12'],
        ['a summer night', '2027-07-01T22:30:00.000Z', '2027-07-02', '00:30'],
        [
            'midnight in winter',
            '2026-12-07T23:00:00.000Z',
            '2026-12-08',
            '00:00',
        ],
    ])('reads %s in Paris', (_label, instant, day, time) => {
        expect(toParisMoment(new Date(instant))).toEqual({ day, time });
    });
});
