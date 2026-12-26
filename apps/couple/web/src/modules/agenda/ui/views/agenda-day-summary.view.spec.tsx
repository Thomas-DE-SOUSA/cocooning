import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import type { AgendaDayViewModel } from '../../view-models/agenda-screen.view-model';
import { aTaskItem, dayTasksOf } from './__tests__/task-items';
import { AgendaDaySummaryView } from './agenda-day-summary.view';

const EMPTY_DAY: AgendaDayViewModel = {
    label: 'Samedi 19 décembre',
    isToday: false,
    items: [],
    tasks: { items: [], doneCount: 0, totalCount: 0 },
};

function renderSummary(day: AgendaDayViewModel) {
    const taps: string[] = [];
    render(
        <WithI18n>
            <AgendaDaySummaryView
                day={day}
                addLabel="Nouvel événement le 19 décembre"
                onOpen={() => taps.push('open')}
                onAdd={() => taps.push('add')}
            />
        </WithI18n>,
    );
    return { taps };
}

describe('Feature: the chosen day at the bottom of the grid (decision 0084)', () => {
    it('says when nothing is planned, opens the day and adds an event on it', () => {
        const { taps } = renderSummary(EMPTY_DAY);

        fireEvent.click(screen.getByText('Samedi 19 décembre'));
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Nouvel événement le 19 décembre',
            }),
        );

        expect(screen.getByText('Rien de prévu')).toBeTruthy();
        expect(taps).toEqual(['open', 'add']);
    });

    it('sums up today, its events and its tasks', () => {
        renderSummary({
            ...EMPTY_DAY,
            isToday: true,
            tasks: dayTasksOf([aTaskItem({})]),
        });

        expect(
            screen.getByText("Aujourd'hui · Rien de prévu · 1 chose à faire"),
        ).toBeTruthy();
    });
});
