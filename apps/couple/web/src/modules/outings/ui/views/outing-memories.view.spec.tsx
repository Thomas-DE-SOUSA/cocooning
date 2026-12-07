import { AN_EXPO_OUTING_LABEL } from '@cocooning/couple-client-business-logic/testing';
import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { OutingMemoriesView } from './outing-memories.view';

describe('Feature: « Souvenirs » (R12)', () => {
    it('counts our memories and shows each date by its most recent one', () => {
        render(
            <WithI18n>
                <OutingMemoriesView
                    memoryCount={12}
                    memories={[
                        {
                            outingId: 'orsay',
                            href: '/dates/orsay',
                            name: 'Musée d’Orsay',
                            label: AN_EXPO_OUTING_LABEL,
                            photoSrc: null,
                            latest: {
                                outingMemoryId: 'm',
                                day: 'samedi 22 novembre 2026',
                                note: 'Une heure devant les Van Gogh',
                                photoSrc: null,
                            },
                        },
                    ]}
                />
            </WithI18n>,
        );

        expect(screen.getByText('12 souvenirs ensemble')).toBeTruthy();
        expect(
            screen
                .getByRole('link', { name: /Musée d’Orsay/ })
                .getAttribute('href'),
        ).toBe('/dates/orsay');
        expect(
            screen.getByText('« Une heure devant les Van Gogh »'),
        ).toBeTruthy();
    });

    it('says how to make a first memory', () => {
        render(
            <WithI18n>
                <OutingMemoriesView
                    memoryCount={0}
                    memories={[]}
                />
            </WithI18n>,
        );

        expect(screen.getByText(/Pas encore de souvenir/)).toBeTruthy();
    });
});
