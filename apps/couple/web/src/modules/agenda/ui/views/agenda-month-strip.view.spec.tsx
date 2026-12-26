import { CalendarEventVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { fireEvent, render, within } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import {
    anEvent,
    LABELS,
    SPORT_ID,
} from '../../presenters/__tests__/calendar-events';
import { presentAgendaMonths } from '../../presenters/agenda-month.presenter';
import type { MonthSwipeHandlers } from '../../view-models/month-swipe.view-model';
import { AgendaMonthStripView } from './agenda-month-strip.view';

const NO_SWIPE: MonthSwipeHandlers = {
    onPointerDown: () => undefined,
    onPointerMove: () => undefined,
    onPointerUp: () => undefined,
    onPointerCancel: () => undefined,
    onClickCapture: () => undefined,
};

const BUSY_SATURDAY = Array.from({ length: 8 }, (_, index) =>
    anEvent({
        title: `Sortie ${index + 1}`,
        startsOn: '2026-12-19',
        startsAt: `1${index}:00`,
    }),
);

const DECEMBER = presentAgendaMonths(
    '2026-12',
    { firstYear: 2015, lastYear: 2036 },
    {
        events: [
            ...BUSY_SATURDAY,
            anEvent({
                title: 'Ski',
                startsOn: '2026-12-26',
                endsOn: '2026-12-31',
                labelId: SPORT_ID,
            }),
            anEvent({
                title: 'Kiné',
                startsOn: '2026-12-08',
                visibility: CalendarEventVisibilityEnum.PRIVATE,
            }),
        ],
        tasks: [],
        labels: LABELS,
        today: '2026-12-26',
    },
);

function renderStrip(gridHeight: number | null) {
    const picked: string[] = [];
    const { container } = render(
        <WithI18n>
            <AgendaMonthStripView
                months={DECEMBER}
                selectedDay="2026-12-26"
                gridRef={null}
                gridHeight={gridHeight}
                offset={0}
                step={0}
                isDragging={false}
                isNavigating={false}
                handlers={NO_SWIPE}
                onPickDay={(day) => picked.push(day)}
            />
        </WithI18n>,
    );
    const current = container.querySelector<HTMLElement>(
        '[data-month="2026-12"]',
    )!;
    return { picked, container, current, shown: within(current) };
}

describe('Feature: the month that fills the screen (decision 0084)', () => {
    it('runs from Monday, each day telling how many events it holds', () => {
        const { shown } = renderStrip(500);

        expect(
            shown.getByRole('button', {
                name: 'Samedi 19 décembre, 8 événements',
            }),
        ).toBeTruthy();
        expect(
            shown.getByRole('button', {
                name: 'Mercredi 2 décembre, rien de prévu',
            }),
        ).toBeTruthy();
    });

    it('chooses a tapped day', () => {
        const { picked, shown } = renderStrip(500);

        fireEvent.click(
            shown.getByRole('button', {
                name: 'Mercredi 2 décembre, rien de prévu',
            }),
        );

        expect(picked).toEqual(['2026-12-02']);
    });

    it('ends a day of eight events on « +5 » when four lanes fit', () => {
        const { current } = renderStrip(500);

        expect(current.textContent).toContain('Sortie 3');
        expect(current.textContent).not.toContain('Sortie 4');
        expect(current.textContent).toContain('+5');
    });

    it('draws a stay as one bar in its colour, and my private event as an outline (R7, R13)', () => {
        const { current } = renderStrip(500);
        const bars = [...current.querySelectorAll('[data-slot="week-bar"]')];
        const ski = bars.find((bar) => bar.textContent === 'Ski');
        const physio = bars.find((bar) => bar.textContent === 'Kiné');

        expect(ski?.getAttribute('data-tint')).toBe('SAGE');
        expect(ski?.className).toContain('bg-label-sage/20');
        expect(physio?.className).toContain('ring-1');
    });

    it('shows three lanes before the phone has measured the grid', () => {
        const { current } = renderStrip(null);

        expect(current.textContent).toContain('Sortie 2');
        expect(current.textContent).not.toContain('Sortie 3');
        expect(current.textContent).toContain('+6');
    });

    it('keeps the months next door out of reach until the grid slides', () => {
        const { container } = renderStrip(500);

        expect(
            container
                .querySelector('[data-month="2026-11"]')
                ?.hasAttribute('inert'),
        ).toBe(true);
        expect(
            container
                .querySelector('[data-month="2026-12"]')
                ?.hasAttribute('inert'),
        ).toBe(false);
    });
});
