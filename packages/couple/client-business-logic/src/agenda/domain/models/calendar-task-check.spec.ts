import { addDays } from '@cocooning/shared-kernel/utils';
import { presentCatchUp } from './calendar-task-catch-up';
import { isCheckable, recurrenceAfterCheck } from './calendar-task-check';
import { nextOccurrences } from './calendar-task-schedule';

const MONDAY = '2026-12-07';
const TUESDAY = '2026-12-08';
const WEDNESDAY = '2026-12-09';
const THURSDAY = '2026-12-10';
const MEDICINE = { intervalDays: 3, anchorOn: MONDAY, endsOn: null };

describe('Feature: which occurrence can be checked, as the API checks it (R17, R18)', () => {
    it.each([
        ['the occurrence of today', MONDAY, MONDAY, true],
        ['yesterday’s, before the next one', MONDAY, TUESDAY, true],
        ['an occurrence to come', THURSDAY, WEDNESDAY, false],
        ['an occurrence once the next one has come', MONDAY, THURSDAY, false],
        ['a day the task does not fall', TUESDAY, TUESDAY, false],
    ])('tells %s', (_label, scheduledOn, today, expected) => {
        expect(isCheckable(MEDICINE, scheduledOn, today)).toBe(expected);
    });
});

describe('Feature: R18, every 3 days from Monday 7, the example of the rules', () => {
    it.each([
        [
            'checked on Monday 7',
            MONDAY,
            MONDAY,
            ['2026-12-10', '2026-12-13', '2026-12-16'],
        ],
        [
            '« le jour prévu » on Tuesday 8',
            TUESDAY,
            MONDAY,
            ['2026-12-10', '2026-12-13', '2026-12-16'],
        ],
        [
            '« aujourd’hui » on Tuesday 8',
            TUESDAY,
            TUESDAY,
            ['2026-12-11', '2026-12-14', '2026-12-17'],
        ],
        [
            '« aujourd’hui » on Wednesday 9',
            WEDNESDAY,
            WEDNESDAY,
            ['2026-12-12', '2026-12-15', '2026-12-18'],
        ],
    ])(
        '%s gives the next occurrences of the table',
        (_label, today, doneOn, expected) => {
            const recurrence = recurrenceAfterCheck(
                MEDICINE,
                { scheduledOn: MONDAY, doneOn },
                today,
            );
            expect(nextOccurrences(recurrence, addDays(today, 1), 3)).toEqual(
                expected,
            );
        },
    );

    it('keeps a finished series as it is after a late check today', () => {
        const once = { ...MEDICINE, endsOn: MONDAY };
        expect(
            recurrenceAfterCheck(
                once,
                { scheduledOn: MONDAY, doneOn: TUESDAY },
                TUESDAY,
            ),
        ).toBe(once);
    });
});

describe('Feature: « faite quand ? » for a late occurrence (R18)', () => {
    it('offers the day it fell or today on Tuesday 8, with the next occurrence of each', () => {
        expect(presentCatchUp(MEDICINE, MONDAY, TUESDAY)).toEqual({
            scheduledOn: MONDAY,
            isYesterday: true,
            onScheduledDay: { doneOn: MONDAY, nextOn: THURSDAY },
            onToday: { doneOn: TUESDAY, nextOn: '2026-12-11' },
        });
    });

    it('says « Prévue lundi » on Wednesday 9, the next one moved to Saturday 12', () => {
        expect(presentCatchUp(MEDICINE, MONDAY, WEDNESDAY)).toEqual({
            scheduledOn: MONDAY,
            isYesterday: false,
            onScheduledDay: { doneOn: MONDAY, nextOn: THURSDAY },
            onToday: { doneOn: WEDNESDAY, nextOn: '2026-12-12' },
        });
    });

    it('has no next occurrence for the last one of a finished series', () => {
        const once = { ...MEDICINE, endsOn: MONDAY };
        expect(presentCatchUp(once, MONDAY, TUESDAY)).toMatchObject({
            onScheduledDay: { nextOn: null },
            onToday: { nextOn: null },
        });
    });
});
