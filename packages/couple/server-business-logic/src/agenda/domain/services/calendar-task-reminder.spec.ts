import {
    type CalendarTaskReminderState,
    isReminderDue,
    parisMomentOf,
} from './calendar-task-reminder';

const MONDAY = '2026-12-07';
const DUE: CalendarTaskReminderState = {
    recurrence: { intervalDays: 3, anchorOn: MONDAY, endsOn: null },
    reminderAt: '08:00',
    lastRemindedOn: null,
    completions: [],
};
const MONDAY_AT_NINE = { day: MONDAY, time: '09:00' };

describe('Feature: when a reminder is due (R21)', () => {
    it('is due at its hour on a day the task falls, not yet reminded nor checked', () => {
        expect(isReminderDue(DUE, MONDAY_AT_NINE)).toBe(true);
        expect(
            isReminderDue(
                { ...DUE, lastRemindedOn: '2026-12-04' },
                MONDAY_AT_NINE,
            ),
        ).toBe(true);
    });

    it.each([
        ['a task without reminder', { reminderAt: null }],
        ['a reminder hour still to come', { reminderAt: '09:01' }],
        ['a reminder already sent today', { lastRemindedOn: MONDAY }],
    ])('is not due for %s', (_label, change) => {
        expect(isReminderDue({ ...DUE, ...change }, MONDAY_AT_NINE)).toBe(
            false,
        );
    });
});

describe('Feature: the Paris moment of an instant (decision 0047)', () => {
    it.each([
        [
            'a winter night, UTC+1',
            '2026-12-07T23:30:00.000Z',
            '2026-12-08',
            '00:30',
        ],
        [
            'a summer evening, UTC+2',
            '2026-07-14T21:59:00.000Z',
            '2026-07-14',
            '23:59',
        ],
        [
            'the hour after the spring change',
            '2026-03-29T01:00:00.000Z',
            '2026-03-29',
            '03:00',
        ],
    ])('reads %s on the Paris wall clock', (_label, instant, day, time) => {
        expect(parisMomentOf(new Date(instant))).toEqual({ day, time });
    });
});
