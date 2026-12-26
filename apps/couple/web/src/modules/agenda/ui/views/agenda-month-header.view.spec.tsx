import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { AgendaMonthHeaderView } from './agenda-month-header.view';

describe('Feature: the header of the month grid (decision 0084)', () => {
    it('names the month shown, opens the twelve months and brings back today', () => {
        const taps: string[] = [];
        render(
            <WithI18n>
                <AgendaMonthHeaderView
                    name="Décembre"
                    year={2026}
                    todayNumber={26}
                    onOpenPicker={() => taps.push('picker')}
                    onShowToday={() => taps.push('today')}
                />
            </WithI18n>,
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Décembre 2026, choisir le mois',
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: "Aujourd'hui" }));

        expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
            'Décembre2026',
        );
        expect(
            screen.getByRole('button', { name: "Aujourd'hui" }).textContent,
        ).toBe('26');
        expect(screen.getByRole('link', { name: 'Nous' })).toBeTruthy();
        expect(taps).toEqual(['picker', 'today']);
    });
});
