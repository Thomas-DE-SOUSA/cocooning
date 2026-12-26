import { Drawer } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { AgendaDaySheetView } from './agenda-day-sheet.view';

describe('Feature: the sheet of a day of the grid (decision 0084)', () => {
    it('names the day, sums it up, adds an event and holds its events', () => {
        const taps: string[] = [];
        render(
            <WithI18n>
                <Drawer open>
                    <AgendaDaySheetView
                        day={{
                            label: 'Samedi 26 décembre',
                            isToday: true,
                            items: [],
                            tasks: { items: [], doneCount: 0, totalCount: 0 },
                        }}
                        onAdd={() => taps.push('add')}
                    >
                        <p>Les événements du jour</p>
                    </AgendaDaySheetView>
                </Drawer>
            </WithI18n>,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

        const sheet = screen.getByRole('dialog', {
            name: 'Samedi 26 décembre',
        });
        expect(sheet.getAttribute('aria-describedby')).not.toBeNull();
        expect(screen.getByText("Aujourd'hui · Rien de prévu")).toBeTruthy();
        expect(screen.getByText('Les événements du jour')).toBeTruthy();
        expect(taps).toEqual(['add']);
    });
});
