import { CalendarTaskId } from '../../domain/value-objects/calendar-task-id.vo';
import { AgendaTestContext } from '../../__tests__/fixtures/agenda-test.context';
import {
    AS_A,
    AS_B,
    AS_STRANGER,
    morningOf,
} from '../../__tests__/fixtures/agenda-test.data';

describe('Feature: list the tasks (R16, R20)', () => {
    let ctx: AgendaTestContext;

    beforeEach(() => {
        ctx = new AgendaTestContext();
    });
    afterEach(() => CalendarTaskId.resetForTests());

    const titlesFor = async (context: typeof AS_A) =>
        (await ctx.listCalendarTasksUseCase().execute(context)).map(
            ({ title }) => title,
        );

    describe('Scenario: R20, each partner sees the shared tasks and their own private ones', () => {
        it('lists them in creation order', async () => {
            ctx.givenTaskOf(AS_A);
            ctx.advanceHours(1);
            ctx.givenPrivateTaskOf(AS_A);
            ctx.advanceHours(1);
            ctx.givenTaskOf(AS_B, { title: 'Arroser' });
            expect(await titlesFor(AS_A)).toEqual([
                'Médicament du chat',
                'Crème',
                'Arroser',
            ]);
            expect(await titlesFor(AS_B)).toEqual([
                'Médicament du chat',
                'Arroser',
            ]);
        });

        it('lists nothing of the couple to another couple', async () => {
            ctx.givenTaskOf(AS_A);
            expect(await titlesFor(AS_STRANGER)).toEqual([]);
        });

        it('leaves a deleted task out', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A);
            await ctx.deleteCalendarTaskUseCase().execute(AS_B, {
                calendarTaskId: calendarTask.id.getValue(),
            });
            expect(await titlesFor(AS_A)).toEqual([]);
        });
    });

    describe('Scenario: R16, R18, the completions of the last 60 days', () => {
        it('returns those of the window only, by day', async () => {
            const calendarTask = ctx.givenTaskOf(AS_A, {
                intervalDays: 1,
                anchorOn: '2026-10-01',
            });
            const calendarTaskId = calendarTask.id.getValue();
            const check = async (day: string) => {
                ctx.dateTimeProvider.setNow(morningOf(day));
                await ctx.checkCalendarTaskUseCase().execute(AS_B, {
                    calendarTaskId,
                    scheduledOn: day,
                    doneOn: day,
                });
            };
            await check('2026-10-07');
            await check('2026-10-08');
            await check('2026-12-07');
            const [view] = await ctx.listCalendarTasksUseCase().execute(AS_A);
            expect(view?.completions).toEqual([
                {
                    scheduledOn: '2026-10-08',
                    doneOn: '2026-10-08',
                    doneBy: AS_B.userId,
                    recordedAt: morningOf('2026-10-08'),
                },
                {
                    scheduledOn: '2026-12-07',
                    doneOn: '2026-12-07',
                    doneBy: AS_B.userId,
                    recordedAt: morningOf('2026-12-07'),
                },
            ]);
        });
    });
});
