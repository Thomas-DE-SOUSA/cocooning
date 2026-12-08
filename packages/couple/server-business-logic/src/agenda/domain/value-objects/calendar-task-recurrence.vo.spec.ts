import { AgendaExceptionCodeEnum } from '@cocooning/couple-contract/agenda';
import { CALENDAR_TASK_INTERVAL_MAX_DAYS } from '@cocooning/couple-shared-kernel/limits';
import { CalendarTaskRecurrence } from './calendar-task-recurrence.vo';

const EVERY_THREE_DAYS = {
    intervalDays: 3,
    anchorOn: '2026-12-07',
    endsOn: null,
};

describe('Feature: the rhythm of a task (R15)', () => {
    it.each([
        ['every day', { intervalDays: 1 }],
        ['once a year', { intervalDays: CALENDAR_TASK_INTERVAL_MAX_DAYS }],
        ['up to a last day', { endsOn: '2027-01-31' }],
        ['on its first day only', { endsOn: '2026-12-07' }],
    ])('accepts a task %s', (_label, change) => {
        const props = { ...EVERY_THREE_DAYS, ...change };
        expect(CalendarTaskRecurrence.create(props).anchorOn).toBe(
            '2026-12-07',
        );
    });

    it.each([[0], [CALENDAR_TASK_INTERVAL_MAX_DAYS + 1], [1.5]])(
        'refuses an interval of %p days',
        (intervalDays) => {
            expect(() =>
                CalendarTaskRecurrence.create({
                    ...EVERY_THREE_DAYS,
                    intervalDays,
                }),
            ).toThrow(
                expect.objectContaining({
                    code: AgendaExceptionCodeEnum.CALENDAR_TASK_INTERVAL_INVALID,
                }),
            );
        },
    );

    it.each([
        ['a first day that does not exist', { anchorOn: '2026-02-29' }],
        ['a last day that is not a day', { endsOn: '31/01/2027' }],
        ['a last day before the first', { endsOn: '2026-12-06' }],
    ])('refuses %s', (_label, change) => {
        expect(() =>
            CalendarTaskRecurrence.create({ ...EVERY_THREE_DAYS, ...change }),
        ).toThrow(
            expect.objectContaining({
                code: AgendaExceptionCodeEnum.CALENDAR_TASK_DAYS_INVALID,
            }),
        );
    });
});

describe('Feature: a catch-up restarts the series (R18)', () => {
    it('moves the first day, the rhythm and the last day kept', () => {
        const recurrence = CalendarTaskRecurrence.create({
            ...EVERY_THREE_DAYS,
            endsOn: '2027-01-31',
        });
        const restarted = recurrence.restartOn('2026-12-08');
        expect([
            restarted.anchorOn,
            restarted.intervalDays,
            restarted.endsOn,
        ]).toEqual(['2026-12-08', 3, '2027-01-31']);
    });

    it('leaves a series already over as it is', () => {
        const recurrence = CalendarTaskRecurrence.create({
            ...EVERY_THREE_DAYS,
            endsOn: '2026-12-07',
        });
        expect(recurrence.restartOn('2026-12-08')).toBe(recurrence);
    });
});
