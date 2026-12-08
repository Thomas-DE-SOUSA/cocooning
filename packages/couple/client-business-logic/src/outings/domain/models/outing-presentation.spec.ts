import {
    OutingAreaKindEnum,
    OutingPriceRangeEnum,
    OutingVisibilityEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { A_DONE_OUTING, AN_OUTING } from '../../../testing/outings-fixtures';
import { OutingAreaDisplayEnum, presentOutingArea } from './outing-area';
import { presentOutingMemories } from './outing-memories';
import { formatOutingPrice } from './outing-price';
import { toParisDay } from './paris-day';

const NO_BREAK_SPACE = ' ';
const { LOW, MEDIUM, HIGH } = OutingPriceRangeEnum;

const memory = (day: string) => ({
    outingMemoryId: day,
    day,
    note: null,
    photoId: null,
});

describe('Feature: the price of a date (R4)', () => {
    it.each([
        [LOW, null, '€'],
        [MEDIUM, null, '€€'],
        [HIGH, null, '€€€'],
        [null, 1250, `12,50${NO_BREAK_SPACE}€`],
        [LOW, 1250, `€ · 12,50${NO_BREAK_SPACE}€`],
        [null, 0, `0${NO_BREAK_SPACE}€`],
        [null, null, null],
    ])('writes %p and %p cents as %p', (priceRange, fixedPriceCents, shown) => {
        expect(
            formatOutingPrice({ priceRange, fixedPriceCents }, 'fr-FR'),
        ).toBe(shown);
    });
});

describe('Feature: where a date is (R10)', () => {
    it.each([
        [
            OutingAreaKindEnum.PARIS_DISTRICT,
            1,
            OutingAreaDisplayEnum.PARIS_FIRST_DISTRICT,
        ],
        [
            OutingAreaKindEnum.PARIS_DISTRICT,
            10,
            OutingAreaDisplayEnum.PARIS_DISTRICT,
        ],
        [
            OutingAreaKindEnum.AROUND_PARIS,
            null,
            OutingAreaDisplayEnum.AROUND_PARIS,
        ],
        [OutingAreaKindEnum.FRANCE, null, OutingAreaDisplayEnum.FRANCE],
        [OutingAreaKindEnum.WORLD, null, OutingAreaDisplayEnum.WORLD],
    ])('shows %p %p as %p', (kind, district, display) => {
        expect(presentOutingArea({ kind, district })).toEqual({
            display,
            district,
        });
    });

    it('shows nothing for a date without an area', () => {
        expect(presentOutingArea(null)).toBeNull();
    });
});

describe('Feature: « Souvenirs » (R12)', () => {
    it('orders the dates by their latest memory and counts every memory', () => {
        const twice = {
            ...A_DONE_OUTING,
            name: 'Twice',
            memories: [
                memory('2026-11-22'),
                memory('2026-09-01'),
                memory('2026-10-01'),
            ],
        };
        const once = { ...A_DONE_OUTING, name: 'Once' };
        const none = { ...AN_OUTING, name: 'None' };
        const summary = presentOutingMemories([none, once, twice]);
        expect(summary.sharedMemoryCount).toBe(4);
        expect(summary.privateMemoryCount).toBe(0);
        expect(summary.outings.map(({ name }) => name)).toEqual([
            'Twice',
            'Once',
            'None',
        ]);
    });

    it('counts apart the memories of the dates I kept for me (R13)', () => {
        const mine = {
            ...A_DONE_OUTING,
            visibility: OutingVisibilityEnum.PRIVATE,
            memories: [memory('2026-11-22'), memory('2026-10-01')],
        };
        const summary = presentOutingMemories([A_DONE_OUTING, mine]);
        expect(summary.sharedMemoryCount).toBe(1);
        expect(summary.privateMemoryCount).toBe(2);
    });
});

describe('Feature: today in Paris (R12)', () => {
    it.each([
        ['2026-12-07T22:59:59.000Z', '2026-12-07'],
        ['2026-12-07T23:00:00.000Z', '2026-12-08'],
        ['2026-07-14T21:30:00.000Z', '2026-07-14'],
        ['2026-07-14T22:30:00.000Z', '2026-07-15'],
    ])('reads %p as the day %p', (instant, day) => {
        expect(toParisDay(new Date(instant))).toBe(day);
    });
});
