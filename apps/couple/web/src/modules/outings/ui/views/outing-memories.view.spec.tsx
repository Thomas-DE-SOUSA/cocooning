import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { ORSAY_MEMORY } from './__tests__/outing-memory-cards';
import { OutingMemoriesView } from './outing-memories.view';

describe('Feature: « Souvenirs » (R12, R13)', () => {
    it('shows each date by its most recent memory', () => {
        render(
            <WithI18n>
                <OutingMemoriesView memories={[ORSAY_MEMORY]} />
            </WithI18n>,
        );

        expect(
            screen
                .getByRole('link', { name: /Musée d’Orsay/ })
                .getAttribute('href'),
        ).toBe('/dates/orsay');
        expect(
            screen.getByText('« Une heure devant les Van Gogh »'),
        ).toBeTruthy();
        expect(screen.queryByText("Rien qu'à moi")).toBeNull();
    });

    it('R13: marks a memory I kept for me', () => {
        render(
            <WithI18n>
                <OutingMemoriesView
                    memories={[{ ...ORSAY_MEMORY, isPrivate: true }]}
                />
            </WithI18n>,
        );

        expect(screen.getByText("Rien qu'à moi")).toBeTruthy();
    });

    it('says how to make a first memory', () => {
        render(
            <WithI18n>
                <OutingMemoriesView memories={[]} />
            </WithI18n>,
        );

        expect(screen.getByText(/Pas encore de souvenir/)).toBeTruthy();
    });
});
