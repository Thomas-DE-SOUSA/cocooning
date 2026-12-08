import {
    CALENDAR_EVENT_TITLE_MAX_LENGTH,
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { CalendarTaskCompletionParamsRequestSchema } from './calendar-task-params.request';
import { CheckCalendarTaskRequestSchema } from './check-calendar-task.request';
import { CreateCalendarTaskRequestSchema } from './create-calendar-task.request';
import { EditCalendarTaskRequestSchema } from './edit-calendar-task.request';

const CALENDAR_TASK_ID = '01936b2e-7c4a-7000-8000-0000000000a1';
const MEDICINE = {
    title: 'Médicament du chat',
    audience: 'BOTH',
    visibility: 'SHARED',
    intervalDays: 3,
    anchorOn: '2026-12-07',
    endsOn: null,
    reminderAt: '08:00',
};

describe.each([
    ['create', CreateCalendarTaskRequestSchema],
    ['edit', EditCalendarTaskRequestSchema],
])('Feature: the form sent to %s a task (R15)', (_action, schema) => {
    it('accepts a title without its surrounding spaces', () => {
        expect(schema.parse({ ...MEDICINE, title: ' Soin ' })).toMatchObject({
            title: 'Soin',
        });
    });

    it('accepts the bounds of the interval, a last day and no reminder', () => {
        const body = {
            ...MEDICINE,
            title: 'a'.repeat(CALENDAR_EVENT_TITLE_MAX_LENGTH),
            intervalDays: CALENDAR_TASK_INTERVAL_MAX_DAYS,
            endsOn: '2027-01-31',
            reminderAt: null,
        };
        expect(schema.safeParse(body).success).toBe(true);
        expect(schema.safeParse({ ...MEDICINE, intervalDays: 1 }).success).toBe(
            true,
        );
    });

    it.each([
        ['an empty title', { title: ' ' }],
        [
            'a title too long',
            { title: 'a'.repeat(CALENDAR_EVENT_TITLE_MAX_LENGTH + 1) },
        ],
        ['an interval of 0 days', { intervalDays: 0 }],
        [
            'an interval too long',
            { intervalDays: CALENDAR_TASK_INTERVAL_MAX_DAYS + 1 },
        ],
        ['an interval that is not whole', { intervalDays: 1.5 }],
        ['a first day that does not exist', { anchorOn: '2026-02-29' }],
        ['a last day that is not a day', { endsOn: '31/01/2027' }],
        ['a missing last day', { endsOn: undefined }],
        ['a reminder that is not an hour', { reminderAt: '24:00' }],
        ['an unknown audience', { audience: 'FRIENDS' }],
        ['an unknown visibility', { visibility: 'PUBLIC' }],
    ])('rejects %s', (_label, change) => {
        expect(schema.safeParse({ ...MEDICINE, ...change }).success).toBe(
            false,
        );
    });
});

describe('Feature: the occurrence named in a route (R17)', () => {
    it('accepts a task identifier and a day', () => {
        const params = {
            calendarTaskId: CALENDAR_TASK_ID,
            scheduledOn: '2026-12-07',
        };
        expect(CalendarTaskCompletionParamsRequestSchema.parse(params)).toEqual(
            params,
        );
    });

    it.each([
        [{ calendarTaskId: 'task', scheduledOn: '2026-12-07' }],
        [{ calendarTaskId: CALENDAR_TASK_ID, scheduledOn: '2026-13-01' }],
    ])('rejects %p', (params) => {
        expect(
            CalendarTaskCompletionParamsRequestSchema.safeParse(params).success,
        ).toBe(false);
    });
});

describe('Feature: the day a task was done (R18)', () => {
    it('accepts a day', () => {
        expect(
            CheckCalendarTaskRequestSchema.parse({ doneOn: '2026-12-08' }),
        ).toEqual({ doneOn: '2026-12-08' });
    });

    it.each([[{ doneOn: null }], [{ doneOn: 'today' }], [{}]])(
        'rejects %p',
        (body) => {
            expect(CheckCalendarTaskRequestSchema.safeParse(body).success).toBe(
                false,
            );
        },
    );
});
