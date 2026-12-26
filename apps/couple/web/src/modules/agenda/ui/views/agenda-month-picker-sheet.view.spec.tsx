import { Drawer } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { presentMonthChoices } from '../../presenters/month-choices.presenter';
import { AgendaMonthPickerSheetView } from './agenda-month-picker-sheet.view';

function renderPicker(hasPreviousYear: boolean) {
    const taps: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <AgendaMonthPickerSheetView
                    year={2026}
                    choices={presentMonthChoices(2026, '2026-12', '2026-12-26')}
                    hasPreviousYear={hasPreviousYear}
                    hasNextYear
                    onChangeYear={(by) => taps.push(`year:${by}`)}
                    onPick={(month) => taps.push(month)}
                />
            </Drawer>
        </WithI18n>,
    );
    return { taps };
}

describe('Feature: the sheet of the twelve months (decision 0084)', () => {
    it('shows the months of the year, the one shown marked, and picks one', () => {
        const { taps } = renderPicker(true);

        fireEvent.click(screen.getByRole('button', { name: 'Mars' }));
        fireEvent.click(screen.getByRole('button', { name: 'Année suivante' }));

        expect(
            screen.getByRole('dialog', { name: 'Choisir le mois' }),
        ).toBeTruthy();
        expect(screen.getByText('2026')).toBeTruthy();
        expect(
            ['Janvier', 'Juin', 'Décembre'].map(
                (name) => screen.getByRole('button', { name }).textContent,
            ),
        ).toEqual(['Janvier', 'Juin', 'Décembre']);
        expect(
            screen
                .getByRole('button', { name: 'Décembre' })
                .getAttribute('aria-current'),
        ).toBe('date');
        expect(taps).toEqual(['2026-03', 'year:1']);
    });

    it('stops at the first year of the agenda', () => {
        renderPicker(false);

        expect(
            screen
                .getByRole('button', { name: 'Année précédente' })
                .hasAttribute('disabled'),
        ).toBe(true);
    });
});
