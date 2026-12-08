import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { OutingMemoriesHeader } from './outing-memories-header';

const renderHeader = (shared: number, mine: number) =>
    render(
        <WithI18n>
            <OutingMemoriesHeader
                sharedMemoryCount={shared}
                privateMemoryCount={mine}
                mode="LIST"
                onChooseMode={() => undefined}
            />
        </WithI18n>,
    );

describe('Feature: the head of « Souvenirs » (R12, R13, R15)', () => {
    it('counts our memories and switches to the map', () => {
        const chosen: string[] = [];
        render(
            <WithI18n>
                <OutingMemoriesHeader
                    sharedMemoryCount={12}
                    privateMemoryCount={0}
                    mode="LIST"
                    onChooseMode={(mode) => chosen.push(mode)}
                />
            </WithI18n>,
        );

        expect(screen.getByText('12 souvenirs ensemble')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Carte' }));
        expect(chosen).toEqual(['MAP']);
    });

    it.each([
        [3, 1, "3 souvenirs ensemble · 1 rien qu'à moi"],
        [0, 2, "2 rien qu'à moi"],
        [1, 0, '1 souvenir ensemble'],
    ])(
        'R13: says %p memories together and %p mine alone as %p',
        (shared, mine, words) => {
            renderHeader(shared, mine);

            expect(screen.getByText(words)).toBeTruthy();
        },
    );
});
