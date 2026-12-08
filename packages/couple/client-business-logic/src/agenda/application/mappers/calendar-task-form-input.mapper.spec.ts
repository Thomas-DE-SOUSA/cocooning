import {
    A_CALENDAR_TASK,
    A_PRIVATE_CALENDAR_TASK,
} from '../../../testing/calendar-tasks-fixtures';
import { createCalendarTaskFormSchema } from '../schemas/calendar-task-form.zod';
import { toCalendarTaskFormInput } from './calendar-task-form-input.mapper';

describe('Feature: the form opened on a task to edit it (R19)', () => {
    it('shows a shared task of both, its start and its reminder', () => {
        expect(toCalendarTaskFormInput(A_CALENDAR_TASK)).toEqual({
            title: 'Médicament du chat',
            audience: 'BOTH',
            isPrivate: false,
            intervalDays: '3',
            startsOn: '2026-12-07',
            endsOn: '',
            hasReminder: true,
            reminderAt: '08:00',
        });
    });

    it('shows a task of mine kept for me, with its last day and without reminder', () => {
        const task = { ...A_PRIVATE_CALENDAR_TASK, endsOn: '2027-01-31' };
        expect(toCalendarTaskFormInput(task)).toMatchObject({
            audience: 'ME',
            isPrivate: true,
            endsOn: '2027-01-31',
            hasReminder: false,
            reminderAt: '',
        });
    });

    it('shows « Moi » to the other partner for a task the author gave them', () => {
        const task = {
            ...A_CALENDAR_TASK,
            isOwner: false,
            audience: 'PARTNER' as const,
        };
        expect(toCalendarTaskFormInput(task).audience).toBe('ME');
    });

    it('gives back a form the schema accepts as it is', () => {
        const schema = createCalendarTaskFormSchema((key) => key);
        expect(
            schema.safeParse(toCalendarTaskFormInput(A_CALENDAR_TASK)).success,
        ).toBe(true);
    });
});
