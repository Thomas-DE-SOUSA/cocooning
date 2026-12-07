import { NO_OUTING_FILTERS } from '@cocooning/couple-client-business-logic/outings';
import { AN_OUTING_LABEL_LIST } from '@cocooning/couple-client-business-logic/testing';
import { Drawer } from '@cocooning/design-system';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { presentOutingFilterGroups } from '../../presenters/outing-filter-groups.presenter';
import { DA_MIMMO_CARD, ORANGERIE_CARD } from './__tests__/outing-cards';
import { OutingFiltersSheetView } from './outing-filters-sheet.view';

function renderFilters(areOtherDistrictsShown = false) {
    const events: string[] = [];
    const cards = [DA_MIMMO_CARD, ORANGERIE_CARD];
    render(
        <WithI18n>
            <Drawer open>
                <OutingFiltersSheetView
                    groups={presentOutingFilterGroups(
                        cards,
                        AN_OUTING_LABEL_LIST.items,
                        {
                            ...NO_OUTING_FILTERS,
                            priceRanges: ['MEDIUM'],
                        },
                    )}
                    labels={AN_OUTING_LABEL_LIST.items}
                    shownCount={1}
                    areOtherDistrictsShown={areOtherDistrictsShown}
                    onToggle={(choice) => events.push(`toggle:${choice.group}`)}
                    onShowOtherDistricts={() => events.push('others')}
                    onClear={() => events.push('clear')}
                    onManageLabels={() => events.push('labels')}
                    onClose={() => events.push('close')}
                />
            </Drawer>
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: the Filtres sheet (R4, R5, R10, R11)', () => {
    it('shows each label with its count, the chosen range filled, the areas and the cuisines', () => {
        renderFilters();

        expect(
            screen.getByRole('button', { name: 'Restaurant · 1' }),
        ).toBeTruthy();
        expect(
            screen
                .getByRole('button', { name: '€€' })
                .getAttribute('aria-pressed'),
        ).toBe('true');
        expect(screen.getByRole('button', { name: 'Paris 1er' })).toBeTruthy();
        expect(
            screen.getByRole('button', { name: 'Autour de Paris' }),
        ).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Italien' })).toBeTruthy();
    });

    it('toggles an option, clears, manages the labels and shows the dates left', async () => {
        const { events, user } = renderFilters();

        await user.click(screen.getByRole('button', { name: 'Expo · 1' }));
        await user.click(screen.getByRole('button', { name: 'Effacer' }));
        await user.click(
            screen.getByRole('button', { name: 'Modifier les étiquettes' }),
        );
        await user.click(screen.getByRole('button', { name: 'Voir 1 date' }));

        expect(events).toEqual(['toggle:LABEL', 'clear', 'labels', 'close']);
    });
});
