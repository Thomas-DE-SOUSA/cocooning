import type { CalendarTaskResponse } from '@cocooning/couple-contract/agenda';
import {
    A_CALENDAR_TASK,
    A_PRIVATE_CALENDAR_TASK,
    A_TASK_OWNER_ID,
    A_TASK_PARTNER_ID,
} from '../../../testing/calendar-tasks-fixtures';
import { presentDayTasks, presentTaskDays } from './day-tasks';

const MONDAY = '2026-12-07';
const TUESDAY = '2026-12-08';
const WEDNESDAY = '2026-12-09';
const THURSDAY = '2026-12-10';
const MEDICINE_ID = A_CALENDAR_TASK.calendarTaskId;
const CREAM_ID = A_PRIVATE_CALENDAR_TASK.calendarTaskId;
const TASKS = [A_CALENDAR_TASK, A_PRIVATE_CALENDAR_TASK];

const checked = (
    task: CalendarTaskResponse,
    scheduledOn: string,
    doneOn: string,
    recordedAt: string,
    doneBy = A_TASK_PARTNER_ID,
): CalendarTaskResponse => ({
    ...task,
    completions: [{ scheduledOn, doneOn, doneBy, recordedAt }],
});

const summaryOf = (
    tasks: ReadonlyArray<CalendarTaskResponse>,
    day: string,
    today: string,
) => {
    const { tasks: shown, ...counts } = presentDayTasks(
        tasks,
        day,
        today,
        A_TASK_OWNER_ID,
    );
    return {
        ...counts,
        rows: shown.map(({ calendarTaskId, scheduledOn, late, completion }) => [
            calendarTaskId,
            scheduledOn,
            late,
            completion,
        ]),
    };
};

describe('Feature: « À faire » under the events of a day (R16, R17)', () => {
    it('shows each task that falls that day, as the reader sees it', () => {
        expect(presentDayTasks(TASKS, MONDAY, MONDAY, A_TASK_OWNER_ID)).toEqual(
            {
                tasks: [
                    {
                        calendarTaskId: MEDICINE_ID,
                        title: 'Médicament du chat',
                        audience: 'BOTH',
                        isPrivate: false,
                        intervalDays: 3,
                        reminderAt: '08:00',
                        scheduledOn: MONDAY,
                        late: null,
                        completion: null,
                    },
                    {
                        calendarTaskId: CREAM_ID,
                        title: 'Crème',
                        audience: 'ME',
                        isPrivate: true,
                        intervalDays: 2,
                        reminderAt: null,
                        scheduledOn: MONDAY,
                        late: null,
                        completion: null,
                    },
                ],
                doneCount: 0,
                totalCount: 2,
            },
        );
    });

    it('says who checked and at what time in Paris: « Fait par toi à 8:12 »', () => {
        const medicine = checked(
            A_CALENDAR_TASK,
            MONDAY,
            MONDAY,
            '2026-12-07T07:12:00.000Z',
        );
        expect(
            summaryOf([medicine, A_PRIVATE_CALENDAR_TASK], MONDAY, MONDAY),
        ).toMatchObject({
            doneCount: 1,
            totalCount: 2,
            rows: [
                [
                    MEDICINE_ID,
                    MONDAY,
                    null,
                    {
                        doneOn: MONDAY,
                        doneBy: 'YOU',
                        doneAt: '08:12',
                    },
                ],
                [CREAM_ID, MONDAY, null, null],
            ],
        });
    });

    it('says « Fait par moi » for a check of the reader', () => {
        const medicine = checked(
            A_CALENDAR_TASK,
            MONDAY,
            MONDAY,
            '2026-12-07T19:30:00.000Z',
            A_TASK_OWNER_ID,
        );
        const [row] = presentDayTasks(
            [medicine],
            MONDAY,
            TUESDAY,
            A_TASK_OWNER_ID,
        ).tasks;
        expect(row?.completion).toMatchObject({
            doneBy: 'ME',
            doneAt: '20:30',
        });
    });

    it('shows only the tasks of a day to come, never the late ones', () => {
        expect(summaryOf(TASKS, THURSDAY, TUESDAY)).toEqual({
            doneCount: 0,
            totalCount: 1,
            rows: [[MEDICINE_ID, THURSDAY, null, null]],
        });
    });

    it('shows a past day as it was, without « Prévue »', () => {
        expect(summaryOf(TASKS, MONDAY, WEDNESDAY).rows).toEqual([
            [MEDICINE_ID, MONDAY, null, null],
            [CREAM_ID, MONDAY, null, null],
        ]);
    });

    it('shows a past day of a task that ended since', () => {
        const ended = { ...A_CALENDAR_TASK, endsOn: MONDAY };
        expect(summaryOf([ended], MONDAY, THURSDAY).totalCount).toBe(1);
    });
});

describe('Feature: R18, a task not checked waits for the next occurrence', () => {
    it('lists first « Prévue hier » on Tuesday 8 for each occurrence of Monday not checked', () => {
        expect(summaryOf(TASKS, TUESDAY, TUESDAY)).toEqual({
            doneCount: 0,
            totalCount: 2,
            rows: [
                [MEDICINE_ID, MONDAY, { isYesterday: true }, null],
                [CREAM_ID, MONDAY, { isYesterday: true }, null],
            ],
        });
    });

    it('says « Prévue lundi » on Wednesday 9, before the tasks of the day', () => {
        expect(summaryOf(TASKS, WEDNESDAY, WEDNESDAY).rows).toEqual([
            [MEDICINE_ID, MONDAY, { isYesterday: false }, null],
            [CREAM_ID, WEDNESDAY, null, null],
        ]);
    });

    it('gives way on Thursday 10, when the next occurrence comes', () => {
        expect(summaryOf([A_CALENDAR_TASK], THURSDAY, THURSDAY).rows).toEqual([
            [MEDICINE_ID, THURSDAY, null, null],
        ]);
    });

    it('is no longer late once checked on an earlier day', () => {
        const medicine = checked(
            A_CALENDAR_TASK,
            MONDAY,
            MONDAY,
            '2026-12-07T19:00:00.000Z',
        );
        expect(summaryOf([medicine], TUESDAY, TUESDAY).rows).toEqual([]);
    });

    it('stays shown as done today after « le jour prévu »', () => {
        const medicine = checked(
            A_CALENDAR_TASK,
            MONDAY,
            MONDAY,
            '2026-12-08T09:00:00.000Z',
        );
        expect(summaryOf([medicine], TUESDAY, TUESDAY)).toEqual({
            doneCount: 1,
            totalCount: 1,
            rows: [
                [
                    MEDICINE_ID,
                    MONDAY,
                    { isYesterday: true },
                    {
                        doneOn: MONDAY,
                        doneBy: 'YOU',
                        doneAt: '10:00',
                    },
                ],
            ],
        });
    });

    it('shows « aujourd’hui » as today’s occurrence done, the series restarted today', () => {
        const caughtUp = checked(
            { ...A_CALENDAR_TASK, anchorOn: TUESDAY },
            TUESDAY,
            TUESDAY,
            '2026-12-08T09:00:00.000Z',
        );
        expect(summaryOf([caughtUp], TUESDAY, TUESDAY)).toEqual({
            doneCount: 1,
            totalCount: 1,
            rows: [
                [
                    MEDICINE_ID,
                    TUESDAY,
                    null,
                    {
                        doneOn: TUESDAY,
                        doneBy: 'YOU',
                        doneAt: '10:00',
                    },
                ],
            ],
        });
    });

    it('keeps the last occurrence of a finished series, caught up today, done on the day it fell', () => {
        const lastTime = checked(
            { ...A_CALENDAR_TASK, endsOn: MONDAY },
            MONDAY,
            TUESDAY,
            '2026-12-08T09:00:00.000Z',
        );
        expect(summaryOf([lastTime], TUESDAY, TUESDAY).rows).toEqual([
            [
                MEDICINE_ID,
                MONDAY,
                { isYesterday: true },
                { doneOn: TUESDAY, doneBy: 'YOU', doneAt: '10:00' },
            ],
        ]);
    });

    it('shows nothing late before a task starts', () => {
        const later = { ...A_CALENDAR_TASK, anchorOn: THURSDAY };
        expect(summaryOf([later], TUESDAY, TUESDAY).rows).toEqual([]);
    });
});

describe('Feature: the ring under the days of the month that have a task (R16)', () => {
    it('marks each day once, in the order of the days, up to the last day of a task', () => {
        const short = { ...A_PRIVATE_CALENDAR_TASK, endsOn: WEDNESDAY };
        expect(
            presentTaskDays(
                [A_CALENDAR_TASK, short],
                '2026-12-01',
                '2026-12-14',
            ),
        ).toEqual([MONDAY, WEDNESDAY, THURSDAY, '2026-12-13']);
    });

    it('marks no day without task', () => {
        expect(presentTaskDays([], '2026-12-01', '2026-12-31')).toEqual([]);
    });
});
