import { A_PLACE_SUGGESTION } from '@cocooning/couple-client-business-logic/testing';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { PlaceSearchState } from '../../view-models/place-search.view-model';
import { DA_MIMMO_CARD } from './__tests__/outing-cards';
import { OutingSearchResultsView } from './outing-search-results.view';

function renderResults(places: PlaceSearchState, found = [DA_MIMMO_CARD]) {
    const events: string[] = [];
    render(
        <WithI18n>
            <OutingSearchResultsView
                view="OURS"
                found={found}
                places={places}
                onChoosePlace={(place) => events.push(`place:${place.name}`)}
                onFillByHand={() => events.push('byHand')}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: one search, our dates first (R9)', () => {
    it('shows our dates, then the places found, then « Remplir à la main »', async () => {
        const { events, user } = renderResults({
            status: 'FOUND',
            places: [A_PLACE_SUGGESTION],
        });

        expect(
            screen.getByRole('heading', { name: 'Déjà dans nos dates' }),
        ).toBeTruthy();
        expect(
            screen.getByRole('heading', { name: 'Ajouter un nouveau lieu' }),
        ).toBeTruthy();
        await user.click(
            screen.getByRole('button', {
                name: `Ajouter ${A_PLACE_SUGGESTION.name}`,
            }),
        );
        await user.click(
            screen.getByRole('button', {
                name: 'Rien ne correspond ? Remplir à la main',
            }),
        );

        expect(events).toEqual([`place:${A_PLACE_SUGGESTION.name}`, 'byHand']);
    });

    it('hides the places when Photon is down, and keeps « Remplir à la main »', () => {
        renderResults({ status: 'UNAVAILABLE' }, []);

        expect(
            screen.queryByRole('heading', { name: 'Ajouter un nouveau lieu' }),
        ).toBeNull();
        expect(
            screen.getByRole('button', { name: /Remplir à la main/ }),
        ).toBeTruthy();
    });

    it('says the places are being searched', () => {
        renderResults({ status: 'SEARCHING' });

        expect(screen.getByText('Recherche des lieux')).toBeTruthy();
    });
});
