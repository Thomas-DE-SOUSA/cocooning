import { A_CALENDAR_TASK } from '@cocooning/couple-client-business-logic/testing';
import type { AgendaTaskItem } from '../view-models/agenda-task.view-model';
import {
    presentCalendarTaskCatchUp,
    resolveCalendarTaskToggle,
} from './calendar-task-check.presenter';

const A_ROW: AgendaTaskItem = {
    calendarTaskId: A_CALENDAR_TASK.calendarTaskId,
    title: 'Médicament du chat',
    audience: 'BOTH',
    isPrivate: false,
    intervalDays: 3,
    reminderAt: '08:00',
    scheduledOn: '2026-12-08',
    late: null,
    completion: null,
    pill: 'BOTH',
    isCheckable: true,
};

describe('Feature: touching the box of a task (R17, R18)', () => {
    it('checks the occurrence of today at once', () => {
        expect(resolveCalendarTaskToggle(A_ROW, '2026-12-08')).toBe('CHECK');
    });

    it('asks « faite quand ? » for an occurrence of an earlier day', () => {
        expect(resolveCalendarTaskToggle(A_ROW, '2026-12-09')).toBe('ASK_WHEN');
    });

    it('unchecks a checked occurrence', () => {
        const done = {
            ...A_ROW,
            completion: {
                doneOn: '2026-12-08',
                doneBy: 'ME',
                doneAt: '8:12',
            },
        } as const;

        expect(resolveCalendarTaskToggle(done, '2026-12-09')).toBe('UNCHECK');
    });
});

describe('Feature: « faite quand ? » (R18)', () => {
    it('offers yesterday, then today, which moves the next one to Friday 11', () => {
        expect(
            presentCalendarTaskCatchUp(
                A_CALENDAR_TASK,
                '2026-12-07',
                '2026-12-08',
            ),
        ).toEqual({
            calendarTaskId: A_CALENDAR_TASK.calendarTaskId,
            title: 'Médicament du chat',
            scheduledOn: '2026-12-07',
            today: '2026-12-08',
            isYesterday: true,
            lateDay: 'lundi',
            scheduledDay: 'lundi 7',
            nextDayAfterToday: 'vendredi 11',
        });
    });

    it('says nothing moves for a series that has ended', () => {
        const once = { ...A_CALENDAR_TASK, endsOn: '2026-12-07' };

        expect(
            presentCalendarTaskCatchUp(once, '2026-12-07', '2026-12-09'),
        ).toMatchObject({ isYesterday: false, nextDayAfterToday: null });
    });
});
