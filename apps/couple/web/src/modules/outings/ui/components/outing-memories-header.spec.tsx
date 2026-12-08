import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { OutingMemoriesHeader } from './outing-memories-header';

describe('Feature: the head of « Souvenirs » (R12, R15)', () => {
    it('counts our memories and switches to the map', () => {
        const chosen: string[] = [];
        render(
            <WithI18n>
                <OutingMemoriesHeader
                    memoryCount={12}
                    mode="LIST"
                    onChooseMode={(mode) => chosen.push(mode)}
                />
            </WithI18n>,
        );

        expect(screen.getByText('12 souvenirs ensemble')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Carte' }));
        expect(chosen).toEqual(['MAP']);
    });
});
