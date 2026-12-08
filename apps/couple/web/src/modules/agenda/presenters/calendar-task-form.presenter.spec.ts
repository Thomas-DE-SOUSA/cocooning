import type { CalendarTaskForm } from '@cocooning/couple-client-business-logic/agenda';
import {
    presentNewCalendarTask,
    presentSteppedInterval,
    toCalendarTaskFormFields,
} from './calendar-task-form.presenter';
import { presentNextOccurrences } from './calendar-task-next-occurrences.presenter';

const TODAY = '2026-12-08';

describe('Feature: the form of a task (R15)', () => {
    it('starts a new task every day from the chosen day, for both, shared, reminder off at 20:00', () => {
        expect(presentNewCalendarTask(TODAY)).toEqual({
            title: '',
            audience: 'BOTH',
            isPrivate: false,
            intervalDays: '1',
            startsOn: TODAY,
            endsOn: '',
            hasReminder: false,
            reminderAt: '20:00',
        });
    });

    it('gives back the inputs of a valid form, no value as an empty input', () => {
        const form: CalendarTaskForm = {
            title: 'Arroser les plantes',
            audience: 'ME',
            isPrivate: true,
            intervalDays: 2,
            startsOn: TODAY,
            endsOn: null,
            reminderAt: null,
        };

        expect(toCalendarTaskFormFields(form)).toEqual({
            ...form,
            intervalDays: '2',
            endsOn: '',
            hasReminder: false,
            reminderAt: '',
        });
    });

    it.each([
        ['1', 1, '2'],
        ['2', -1, '1'],
        ['1', -1, '1'],
        ['365', 1, '365'],
        ['', 1, '2'],
    ])('steps « %s » by %i to « %s », from 1 to 365', (text, step, next) => {
        expect(presentSteppedInterval(text, step)).toBe(next);
    });
});

describe('Feature: « Prochaines fois » (R15)', () => {
    const EVERY_OTHER_DAY = {
        intervalDays: '2',
        startsOn: TODAY,
        endsOn: '',
    };

    it('writes the next three days after today, the month once', () => {
        expect(presentNextOccurrences(EVERY_OTHER_DAY, TODAY)).toBe(
            'jeudi 10, samedi 12, lundi 14 décembre',
        );
    });

    it('writes the month of each month crossed', () => {
        expect(
            presentNextOccurrences(
                { ...EVERY_OTHER_DAY, startsOn: '2026-12-29' },
                TODAY,
            ),
        ).toBe('mardi 29, jeudi 31 décembre, samedi 2 janvier');
    });

    it('stops at the last day, and says nothing once the series is over', () => {
        expect(
            presentNextOccurrences(
                { ...EVERY_OTHER_DAY, endsOn: '2026-12-12' },
                TODAY,
            ),
        ).toBe('jeudi 10, samedi 12 décembre');
        expect(
            presentNextOccurrences(
                { ...EVERY_OTHER_DAY, endsOn: TODAY },
                TODAY,
            ),
        ).toBeNull();
    });

    it.each([
        { ...EVERY_OTHER_DAY, intervalDays: '0' },
        { ...EVERY_OTHER_DAY, intervalDays: 'deux' },
        { ...EVERY_OTHER_DAY, startsOn: '' },
        { ...EVERY_OTHER_DAY, endsOn: '2026-12-01' },
    ])('says nothing while a field is unreadable, %o', (fields) => {
        expect(presentNextOccurrences(fields, TODAY)).toBeNull();
    });
});
