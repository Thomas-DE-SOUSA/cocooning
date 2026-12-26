import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { anEvent, LABELS, SPORT_ID } from './__tests__/calendar-events';
import { presentRangeDays } from './month-grid.presenter';
import { presentWeekEvents } from './week-events.presenter';

const WEEK_OF_THE_14TH = presentRangeDays({
    from: '2026-12-14',
    to: '2026-12-20',
});
const WEEK_OF_THE_28TH = presentRangeDays({
    from: '2026-12-28',
    to: '2027-01-03',
});

const barsOf = (events: Parameters<typeof presentWeekEvents>[0]) =>
    presentWeekEvents(events, WEEK_OF_THE_14TH, LABELS, '2026-12').map(
        ({ title, column, span, lane }) => ({ title, column, span, lane }),
    );

describe('Feature: the events of a week of the month grid (decision 0084)', () => {
    it('draws an event of several days as one bar over its days', () => {
        expect(
            barsOf([
                anEvent({
                    title: 'Week-end à Lille',
                    startsOn: '2026-12-19',
                    endsOn: '2026-12-20',
                }),
            ]),
        ).toEqual([{ title: 'Week-end à Lille', column: 5, span: 2, lane: 0 }]);
    });

    it('cuts a bar at the edges of the week, open on the side it goes on', () => {
        const [ski] = presentWeekEvents(
            [anEvent({ startsOn: '2026-12-31', endsOn: '2027-01-05' })],
            WEEK_OF_THE_28TH,
            LABELS,
            '2026-12',
        );
        const [rest] = presentWeekEvents(
            [anEvent({ startsOn: '2026-12-31', endsOn: '2027-01-05' })],
            presentRangeDays({ from: '2027-01-04', to: '2027-01-10' }),
            LABELS,
            '2027-01',
        );

        expect(ski).toMatchObject({
            column: 3,
            span: 4,
            opensBefore: false,
            runsAfter: true,
            isInMonth: true,
        });
        expect(rest).toMatchObject({
            column: 0,
            span: 2,
            opensBefore: true,
            runsAfter: false,
        });
    });

    it('lays the first day first and the longest next, then all-day before the hours', () => {
        expect(
            barsOf([
                anEvent({
                    title: 'Yoga',
                    startsOn: '2026-12-15',
                    startsAt: '19:00',
                }),
                anEvent({
                    title: 'Marché',
                    startsOn: '2026-12-15',
                    startsAt: null,
                }),
                anEvent({
                    title: 'Voyage',
                    startsOn: '2026-12-15',
                    endsOn: '2026-12-17',
                }),
                anEvent({
                    title: 'Dîner',
                    startsOn: '2026-12-16',
                    startsAt: '20:00',
                }),
            ]),
        ).toEqual([
            { title: 'Voyage', column: 1, span: 3, lane: 0 },
            { title: 'Marché', column: 1, span: 1, lane: 1 },
            { title: 'Yoga', column: 1, span: 1, lane: 2 },
            { title: 'Dîner', column: 2, span: 1, lane: 1 },
        ]);
    });

    it('R7, R13, colours a bar by its label and keeps my private event apart', () => {
        const [bar] = presentWeekEvents(
            [
                anEvent({
                    startsOn: '2026-12-16',
                    labelId: SPORT_ID,
                    visibility: CalendarEventVisibilityEnum.PRIVATE,
                }),
            ],
            WEEK_OF_THE_14TH,
            LABELS,
            '2026-12',
        );

        expect(bar).toMatchObject({ tint: 'SAGE', isPrivate: true });
    });

    it('pales an event of the month next door, not one that runs into the month shown', () => {
        const [january, newYearsEve] = presentWeekEvents(
            [
                anEvent({ startsOn: '2027-01-02' }),
                anEvent({ startsOn: '2026-12-31', endsOn: '2027-01-01' }),
            ],
            WEEK_OF_THE_28TH,
            LABELS,
            '2027-01',
        );

        expect(newYearsEve?.isInMonth).toBe(true);
        expect(january?.isInMonth).toBe(true);
        const [ski] = presentWeekEvents(
            [anEvent({ startsOn: '2026-12-29', endsOn: '2026-12-30' })],
            WEEK_OF_THE_28TH,
            LABELS,
            '2027-01',
        );
        expect(ski?.isInMonth).toBe(false);
    });

    it('leaves out the events of other weeks', () => {
        expect(barsOf([anEvent({ startsOn: '2026-12-21' })])).toEqual([]);
    });
});
