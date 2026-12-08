import {
    CALENDAR_EVENT_TITLE_MAX_LENGTH,
    CALENDAR_TASK_INTERVAL_MAX_DAYS,
} from '@cocooning/couple-shared-kernel/limits';
import { createCalendarTaskFormSchema } from './calendar-task-form.zod';

const schema = createCalendarTaskFormSchema((key) => `t:${key}`);
const A_FORM = {
    title: 'Médicament du chat',
    audience: 'BOTH',
    isPrivate: false,
    intervalDays: '3',
    startsOn: '2026-12-07',
    endsOn: '',
    hasReminder: true,
    reminderAt: '08:00',
};
type FormInput = typeof A_FORM;

const issuesOf = (change: Partial<FormInput>) => {
    const result = schema.safeParse({ ...A_FORM, ...change });
    return result.success
        ? []
        : result.error.issues.map(({ path, message }) => [
              path.join('.'),
              message,
          ]);
};

describe('Feature: the task typed in the agenda form (R15, R20)', () => {
    it('trims the texts, reads the interval as a number and the empty last day as none', () => {
        expect(
            schema.parse({
                ...A_FORM,
                title: ' Médicament ',
                intervalDays: ' 3 ',
            }),
        ).toEqual({
            title: 'Médicament',
            audience: 'BOTH',
            isPrivate: false,
            intervalDays: 3,
            startsOn: '2026-12-07',
            endsOn: null,
            reminderAt: '08:00',
        });
    });

    it('drops the hour of a reminder switched off', () => {
        expect(
            schema.parse({ ...A_FORM, hasReminder: false }).reminderAt,
        ).toBeNull();
    });

    it.each([
        ['a task of mine kept for me', { isPrivate: true, audience: 'ME' }],
        ['a last day on the first one', { endsOn: '2026-12-07' }],
        ['every day', { intervalDays: '1' }],
        [
            'the widest interval',
            { intervalDays: String(CALENDAR_TASK_INTERVAL_MAX_DAYS) },
        ],
        ['no reminder', { hasReminder: false, reminderAt: '' }],
        [
            'the longest title',
            { title: 'a'.repeat(CALENDAR_EVENT_TITLE_MAX_LENGTH) },
        ],
    ])('accepts %s', (_label, change) => {
        expect(issuesOf(change)).toEqual([]);
    });

    it.each([
        ['an empty title', { title: ' ' }, 'title', 'title.errors.required'],
        [
            'a title too long',
            { title: 'a'.repeat(CALENDAR_EVENT_TITLE_MAX_LENGTH + 1) },
            'title',
            'title.errors.tooLong',
        ],
        [
            'no interval',
            { intervalDays: ' ' },
            'intervalDays',
            'interval.errors.required',
        ],
        [
            'an interval of 0 days',
            { intervalDays: '0' },
            'intervalDays',
            'interval.errors.outOfRange',
        ],
        [
            'an interval too wide',
            { intervalDays: String(CALENDAR_TASK_INTERVAL_MAX_DAYS + 1) },
            'intervalDays',
            'interval.errors.outOfRange',
        ],
        [
            'an interval that is not whole',
            { intervalDays: '1,5' },
            'intervalDays',
            'interval.errors.outOfRange',
        ],
        [
            'no first day',
            { startsOn: '' },
            'startsOn',
            'moment.errors.startsOnRequired',
        ],
        [
            'a last day that does not exist',
            { endsOn: '2026-02-30' },
            'endsOn',
            'moment.errors.dayInvalid',
        ],
        [
            'a last day before the first one',
            { endsOn: '2026-12-06' },
            'endsOn',
            'moment.errors.endsOnBeforeStartsOn',
        ],
        [
            'a reminder without its hour',
            { reminderAt: '' },
            'reminderAt',
            'reminder.errors.required',
        ],
        [
            'a reminder hour that is not one',
            { reminderAt: '24:00' },
            'reminderAt',
            'moment.errors.hourInvalid',
        ],
        [
            'a task « rien que pour moi » done by both',
            { isPrivate: true, audience: 'BOTH' },
            'audience',
            'audience.errors.privateNotForMe',
        ],
        [
            'no one to do it',
            { audience: '' },
            'audience',
            'audience.errors.required',
        ],
    ])(
        'refuses %s with its translated message (decision 0031)',
        (_label, change, path, key) => {
            expect(issuesOf(change)).toEqual([[path, `t:form.${key}`]]);
        },
    );
});
