import {
    A_CALENDAR_TASK,
    A_PRIVATE_CALENDAR_TASK,
    A_TASK_OWNER_ID,
    A_TASK_PARTNER_ID,
} from '@cocooning/couple-client-business-logic/testing';
import { presentAgendaDayTasks } from './agenda-tasks.presenter';

const MEDICINE = A_CALENDAR_TASK;
const readerOn = (today: string, tasks = [MEDICINE]) => ({
    tasks,
    viewerId: A_TASK_OWNER_ID,
    today,
});

describe('Feature: « À faire » of a day (R16 to R18)', () => {
    it('R16, lists the task of the day with who does it and nothing done yet', () => {
        expect(
            presentAgendaDayTasks(readerOn('2026-12-10'), '2026-12-10'),
        ).toEqual({
            items: [
                expect.objectContaining({
                    title: 'Médicament du chat',
                    scheduledOn: '2026-12-10',
                    pill: 'BOTH',
                    late: null,
                    completion: null,
                    isCheckable: true,
                }),
            ],
            doneCount: 0,
            totalCount: 1,
        });
    });

    it('R18, puts a late occurrence first, « Prévue hier », with the pill of my private task', () => {
        const { items } = presentAgendaDayTasks(
            readerOn('2026-12-10', [MEDICINE, A_PRIVATE_CALENDAR_TASK]),
            '2026-12-10',
        );

        expect(
            items.map(({ title, pill, late }) => ({ title, pill, late })),
        ).toEqual([
            {
                title: 'Crème',
                pill: 'PRIVATE',
                late: { isYesterday: true, weekday: 'mercredi' },
            },
            { title: 'Médicament du chat', pill: 'BOTH', late: null },
        ]);
    });

    it('R18, names the weekday of an older late occurrence, « Prévue lundi »', () => {
        const { items } = presentAgendaDayTasks(
            readerOn('2026-12-09'),
            '2026-12-09',
        );

        expect(items[0]?.late).toEqual({
            isYesterday: false,
            weekday: 'lundi',
        });
    });

    it('R17, says who checked it and at what time, « 8:12 », and counts it done', () => {
        const checked = {
            ...MEDICINE,
            completions: [
                {
                    scheduledOn: '2026-12-10',
                    doneOn: '2026-12-10',
                    doneBy: A_TASK_PARTNER_ID,
                    recordedAt: '2026-12-10T07:12:00.000Z',
                },
            ],
        };

        const tasks = presentAgendaDayTasks(
            readerOn('2026-12-10', [checked]),
            '2026-12-10',
        );

        expect(tasks.items[0]?.completion).toEqual({
            doneOn: '2026-12-10',
            doneBy: 'YOU',
            doneAt: '8:12',
        });
        expect(tasks.doneCount).toBe(1);
    });

    it('keeps the box of an occurrence to come untouchable', () => {
        const { items } = presentAgendaDayTasks(
            readerOn('2026-12-10'),
            '2026-12-13',
        );

        expect(items[0]?.isCheckable).toBe(false);
    });

    it('has nothing to show without any task to read', () => {
        expect(
            presentAgendaDayTasks(
                { tasks: [], viewerId: null, today: '2026-12-10' },
                '2026-12-10',
            ),
        ).toEqual({ items: [], doneCount: 0, totalCount: 0 });
    });
});
